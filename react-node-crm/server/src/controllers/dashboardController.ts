import type { Request, Response } from 'express';
import prisma from '../lib/db.js';

// @desc    Get dashboard statistics
// @route   GET /api/dashboard/stats
// @access  Private
export const getDashboardStats = async (req: Request, res: Response): Promise<void> => {
    const user = (req as any).user;
    // Ensure tenantId is null if not present, to match DB NULLs
    const tenantId = user?.tenantId === undefined ? null : user.tenantId;

    try {
        const leadWhere: any = { tenantId };
        const ticketWhere: any = { tenantId };
        const activityWhere: any = { tenantId };

        if (user.role === 'SALES') {
            leadWhere.ownerId = user.id;
        } else if (user.role === 'SUPPORT') {
            ticketWhere.assignedTo = user.id;
        }

        // 1. Total Revenue (Sum of value from WON leads)
        const wonLeads = await prisma.lead.aggregate({
            where: {
                ...leadWhere,
                status: 'WON',
            },
            _sum: {
                value: true,
            },
        });

        // 2. Active Leads (NEW, CONTACTED, QUALIFIED)
        const activeLeadsCount = await prisma.lead.count({
            where: {
                ...leadWhere,
                status: {
                    in: ['NEW', 'CONTACTED', 'QUALIFIED'],
                },
            },
        });

        // 3. Win Rate
        const totalLeads = await prisma.lead.count({ where: leadWhere });
        const wonCount = await prisma.lead.count({
            where: {
                ...leadWhere,
                status: 'WON'
            }
        });
        const winRate = totalLeads > 0 ? Math.round((wonCount / totalLeads) * 100) : 0;

        // 4. Open Tickets
        const openTicketsCount = await prisma.ticket.count({
            where: {
                ...ticketWhere,
                status: {
                    in: ['OPEN', 'IN_PROGRESS'],
                },
            },
        });

        // 5. Recent Leads
        const recentLeads = await prisma.lead.findMany({
            where: leadWhere,
            take: 5,
            orderBy: { createdAt: 'desc' },
            select: {
                id: true,
                name: true,
                status: true,
                createdAt: true,
            }
        });

        // 6. Recent Activities
        const recentActivities = await prisma.activity.findMany({
            where: activityWhere,
            take: 10,
            orderBy: { createdAt: 'desc' },
            include: {
                user: {
                    select: { name: true },
                },
            },
        });

        res.json({
            revenue: wonLeads._sum.value || 0,
            activeLeads: activeLeadsCount,
            winRate: `${winRate}%`,
            openTickets: openTicketsCount,
            recentLeads,
            recentActivities,
        });
    } catch (error) {
        console.error('Dashboard Stats Error:', error);
        res.status(500).json({ message: error instanceof Error ? error.message : 'Server error' });
    }
};
// @desc    Get manager dashboard statistics
// @route   GET /api/dashboard/manager
// @access  Private/Admin
export const getManagerStats = async (req: Request, res: Response): Promise<void> => {
    const user = (req as any).user;
    const tenantId = user?.tenantId;

    try {
        // 1. Leads by Owner (Team Performance)
        const teamPerformance = await prisma.user.findMany({
            where: { tenantId },
            select: {
                id: true,
                name: true,
                _count: {
                    select: {
                        leads: true,
                        assignedTickets: true,
                    }
                }
            }
        });

        // 2. Lead Status Distribution
        const statusReport = await prisma.lead.groupBy({
            by: ['status'],
            where: { tenantId },
            _count: {
                _all: true
            }
        });

        // 3. Total stats across tenant
        const totalUsers = await prisma.user.count({ where: { tenantId } });
        const totalLeads = await prisma.lead.count({ where: { tenantId } });
        const totalOpportunities = await prisma.opportunity.count({
            where: { lead: { tenantId } }
        });

        res.json({
            teamPerformance,
            statusReport,
            summary: {
                totalUsers,
                totalLeads,
                totalOpportunities,
            }
        });
    } catch (error) {
        res.status(500).json({ message: error instanceof Error ? error.message : 'Server error' });
    }
};
