import type { Request, Response } from 'express';
import prisma from '../lib/db.js';
import { logActivity } from '../utils/activityLogger.js';

// @desc    Create a new opportunity
// @route   POST /api/opportunities
// @access  Private
export const createOpportunity = async (req: Request, res: Response): Promise<void> => {
    const { leadId, stage, amount, probability, estimatedCloseDate } = req.body;
    const user = (req as any).user;

    try {
        const opportunity = await prisma.opportunity.create({
            data: {
                leadId,
                stage: stage || 'PROSPECTING',
                amount: amount ? Number(amount) : null,
                probability: probability ? Number(probability) : null,
                estimatedCloseDate: estimatedCloseDate ? new Date(estimatedCloseDate) : null,
            },
        });

        await logActivity({
            userId: user.id,
            tenantId: user.tenantId,
            entityType: 'OPPORTUNITY',
            entityId: opportunity.id,
            action: 'CREATE',
            description: `Opportunity created for lead ${opportunity.leadId}.`,
        });

        res.status(201).json(opportunity);
    } catch (error) {
        res.status(500).json({ message: error instanceof Error ? error.message : 'Server error' });
    }
};

// @desc    Get all opportunities
// @route   GET /api/opportunities
// @access  Private
export const getOpportunities = async (req: Request, res: Response): Promise<void> => {
    const user = (req as any).user;
    try {
        const query: any = {
            lead: {
                tenantId: user?.tenantId || undefined,
            },
        };

        if (user?.role === 'SALES') {
            query.lead.ownerId = user.id;
        }

        const opportunities = await prisma.opportunity.findMany({
            where: query,
            include: {
                lead: true,
            },
            orderBy: { createdAt: 'desc' },
        });
        res.json(opportunities);
    } catch (error) {
        res.status(500).json({ message: error instanceof Error ? error.message : 'Server error' });
    }
};

// @desc    Get opportunity by ID
// @route   GET /api/opportunities/:id
// @access  Private
export const getOpportunityById = async (req: Request, res: Response): Promise<void> => {
    const user = (req as any).user;
    try {
        const opportunity = await prisma.opportunity.findFirst({
            where: {
                id: req.params.id as string,
                lead: {
                    tenantId: user?.tenantId || undefined,
                },
            },
            include: {
                lead: true,
            },
        });

        if (opportunity) {
            res.json(opportunity);
        } else {
            res.status(404).json({ message: 'Opportunity not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error instanceof Error ? error.message : 'Server error' });
    }
};

// @desc    Update opportunity
// @route   PUT /api/opportunities/:id
// @access  Private
export const updateOpportunity = async (req: Request, res: Response): Promise<void> => {
    const user = (req as any).user;
    try {
        const opportunity = await prisma.opportunity.findFirst({
            where: {
                id: req.params.id as string,
                lead: {
                    tenantId: user?.tenantId || undefined,
                },
            },
        });

        if (!opportunity) {
            res.status(404).json({ message: 'Opportunity not found' });
            return;
        }

        const updatedOpportunity = await prisma.opportunity.update({
            where: { id: req.params.id as string },
            data: req.body,
        });

        await logActivity({
            userId: user.id,
            tenantId: user.tenantId,
            entityType: 'OPPORTUNITY',
            entityId: updatedOpportunity.id,
            action: 'UPDATE',
            description: `Opportunity stage updated to ${updatedOpportunity.stage}.`,
        });

        res.json(updatedOpportunity);
    } catch (error) {
        res.status(500).json({ message: error instanceof Error ? error.message : 'Server error' });
    }
};

// @desc    Delete opportunity
// @route   DELETE /api/opportunities/:id
// @access  Private
export const deleteOpportunity = async (req: Request, res: Response): Promise<void> => {
    const user = (req as any).user;
    try {
        const opportunity = await prisma.opportunity.findFirst({
            where: {
                id: req.params.id as string,
                lead: {
                    tenantId: user?.tenantId || undefined,
                },
            },
        });

        if (!opportunity) {
            res.status(404).json({ message: 'Opportunity not found' });
            return;
        }

        await prisma.opportunity.delete({
            where: { id: req.params.id as string },
        });

        await logActivity({
            userId: user.id,
            tenantId: user.tenantId,
            entityType: 'OPPORTUNITY',
            entityId: opportunity.id,
            action: 'DELETE',
            description: `Opportunity removed.`,
        });

        res.json({ message: 'Opportunity removed' });
    } catch (error) {
        res.status(500).json({ message: error instanceof Error ? error.message : 'Server error' });
    }
};
