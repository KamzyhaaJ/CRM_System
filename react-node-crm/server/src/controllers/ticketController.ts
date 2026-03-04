import type { Request, Response } from 'express';
import prisma from '../lib/db.js';
import { logActivity } from '../utils/activityLogger.js';
import { emitNotification } from '../lib/socket.js';

// @desc    Create a new ticket
// @route   POST /api/tickets
// @access  Private
export const createTicket = async (req: Request, res: Response): Promise<void> => {
    const { title, description, priority, status } = req.body;
    const user = (req as any).user;

    try {
        const ticket = await prisma.ticket.create({
            data: {
                title,
                description,
                priority: priority || 'MEDIUM',
                status: status || 'OPEN',
                createdById: user.id,
                tenantId: user.tenantId,
            },
        });

        await logActivity({
            userId: user.id,
            tenantId: user.tenantId,
            entityType: 'TICKET',
            entityId: ticket.id,
            action: 'CREATE',
            description: `Ticket #${ticket.id.slice(0, 8)} "${ticket.title}" was submitted.`,
        });

        res.status(201).json(ticket);
    } catch (error) {
        res.status(500).json({ message: error instanceof Error ? error.message : 'Server error' });
    }
};

// @desc    Get all tickets
// @route   GET /api/tickets
// @access  Private
export const getTickets = async (req: Request, res: Response): Promise<void> => {
    const user = (req as any).user;
    try {
        const query: any = {
            tenantId: user?.tenantId || undefined,
        };

        if (user?.role === 'SALES' || user?.role === 'SUPPORT') {
            query.OR = [
                { createdById: user.id },
                { assignedTo: user.id }
            ];
        }

        const tickets = await prisma.ticket.findMany({
            where: query,
            include: {
                createdBy: {
                    select: { id: true, name: true, email: true },
                },
                assignee: {
                    select: { id: true, name: true },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
        res.json(tickets);
    } catch (error) {
        res.status(500).json({ message: error instanceof Error ? error.message : 'Server error' });
    }
};

// @desc    Get ticket by ID
// @route   GET /api/tickets/:id
// @access  Private
export const getTicketById = async (req: Request, res: Response): Promise<void> => {
    const user = (req as any).user;
    try {
        const ticket = await prisma.ticket.findFirst({
            where: {
                id: req.params.id as string,
                tenantId: user?.tenantId ?? null,
            },
            include: {
                createdBy: {
                    select: { id: true, name: true },
                },
                assignee: {
                    select: { id: true, name: true },
                },
            },
        });

        if (ticket) {
            res.json(ticket);
        } else {
            res.status(404).json({ message: 'Ticket not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error instanceof Error ? error.message : 'Server error' });
    }
};

// @desc    Update ticket
// @route   PUT /api/tickets/:id
// @access  Private
export const updateTicket = async (req: Request, res: Response): Promise<void> => {
    const user = (req as any).user;
    try {
        const ticket = await prisma.ticket.findFirst({
            where: {
                id: req.params.id as string,
                tenantId: user?.tenantId || undefined,
            },
        });

        if (!ticket) {
            res.status(404).json({ message: 'Ticket not found' });
            return;
        }

        const updatedTicket = await prisma.ticket.update({
            where: { id: req.params.id as string },
            data: req.body,
        });

        // Notify if assigned to someone new
        if (req.body.assignedTo && req.body.assignedTo !== ticket.assignedTo) {
            const notification = await prisma.notification.create({
                data: {
                    userId: req.body.assignedTo,
                    title: 'New Ticket Assigned',
                    message: `You have been assigned to: ${updatedTicket.title}`,
                    type: 'INFO',
                    link: '/tickets'
                }
            });
            emitNotification(req.body.assignedTo, notification);
        }

        await logActivity({
            userId: user.id,
            tenantId: user.tenantId,
            entityType: 'TICKET',
            entityId: updatedTicket.id,
            action: 'UPDATE',
            description: `Ticket #${updatedTicket.id.slice(0, 8)} status updated to ${updatedTicket.status}.`,
        });

        res.json(updatedTicket);
    } catch (error) {
        res.status(500).json({ message: error instanceof Error ? error.message : 'Server error' });
    }
};

// @desc    Delete ticket
// @route   DELETE /api/tickets/:id
// @access  Private
export const deleteTicket = async (req: Request, res: Response): Promise<void> => {
    const user = (req as any).user;
    try {
        const ticket = await prisma.ticket.findFirst({
            where: {
                id: req.params.id as string,
                tenantId: user?.tenantId || undefined,
            },
        });

        if (!ticket) {
            res.status(404).json({ message: 'Ticket not found' });
            return;
        }

        await prisma.ticket.delete({
            where: { id: req.params.id as string },
        });

        await logActivity({
            userId: user.id,
            tenantId: user.tenantId,
            entityType: 'TICKET',
            entityId: ticket.id,
            action: 'DELETE',
            description: `Ticket #${ticket.id.slice(0, 8)} was removed.`,
        });

        res.json({ message: 'Ticket removed' });
    } catch (error) {
        res.status(500).json({ message: error instanceof Error ? error.message : 'Server error' });
    }
};
