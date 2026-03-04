import type { Request, Response } from 'express';
import prisma from '../lib/db.js';
import { logActivity } from '../utils/activityLogger.js';
import { calculateLeadScore } from '../utils/aiScorer.js';

// @desc    Create a new lead
// @route   POST /api/leads
// @access  Private
export const createLead = async (req: Request, res: Response): Promise<void> => {
    const { name, email, phone, source, value, status } = req.body;

    try {
        const score = calculateLeadScore({ email, phone, value, status, source });
        const lead = await prisma.lead.create({
            data: {
                name,
                email,
                phone,
                source,
                value,
                score,
                status: status || 'NEW',
                ownerId: req.user?.id, // Assigned to creator by default
                tenantId: req.user?.tenantId,
            },
        });

        await logActivity({
            userId: req.user.id,
            tenantId: req.user.tenantId,
            entityType: 'LEAD',
            entityId: lead.id,
            action: 'CREATE',
            description: `Lead "${lead.name}" was created.`,
        });

        res.status(201).json(lead);
    } catch (error) {
        res.status(500).json({ message: error instanceof Error ? error.message : 'Server error' });
    }
};

// @desc    Get all leads
// @route   GET /api/leads
// @access  Private
export const getLeads = async (req: Request, res: Response): Promise<void> => {
    try {
        const query: any = {
            tenantId: req.user?.tenantId,
        };

        // SALES can only see their own leads, ADMIN/MANAGER can see all
        if (req.user?.role === 'SALES') {
            query.ownerId = req.user.id;
        }

        const leads = await prisma.lead.findMany({
            where: query,
            include: {
                owner: {
                    select: { id: true, name: true, email: true },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
        res.json(leads);
    } catch (error) {
        res.status(500).json({ message: error instanceof Error ? error.message : 'Server error' });
    }
};

// @desc    Get lead by ID
// @route   GET /api/leads/:id
// @access  Private
export const getLeadById = async (req: Request, res: Response): Promise<void> => {
    try {
        const lead = await prisma.lead.findFirst({
            where: {
                id: req.params.id as string,
                tenantId: req.user?.tenantId,
            },
            include: {
                owner: {
                    select: { id: true, name: true },
                },
            },
        });

        if (lead) {
            res.json(lead);
        } else {
            res.status(404).json({ message: 'Lead not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error instanceof Error ? error.message : 'Server error' });
    }
};

// @desc    Update lead
// @route   PUT /api/leads/:id
// @access  Private
export const updateLead = async (req: Request, res: Response): Promise<void> => {
    try {
        const lead = await prisma.lead.findFirst({
            where: {
                id: req.params.id as string,
                tenantId: req.user?.tenantId,
            },
        });

        if (!lead) {
            res.status(404).json({ message: 'Lead not found' });
            return;
        }

        const score = calculateLeadScore({ ...lead, ...req.body });
        const updatedLead = await prisma.lead.update({
            where: { id: req.params.id as string },
            data: { ...req.body, score },
        });

        await logActivity({
            userId: req.user.id,
            tenantId: req.user.tenantId,
            entityType: 'LEAD',
            entityId: updatedLead.id,
            action: 'UPDATE',
            description: `Lead "${updatedLead.name}" was updated.`,
        });

        res.json(updatedLead);
    } catch (error) {
        res.status(500).json({ message: error instanceof Error ? error.message : 'Server error' });
    }
};

// @desc    Delete lead
// @route   DELETE /api/leads/:id
// @access  Private
export const deleteLead = async (req: Request, res: Response): Promise<void> => {
    try {
        const lead = await prisma.lead.findFirst({
            where: {
                id: req.params.id as string,
                tenantId: req.user?.tenantId,
            },
        });

        if (!lead) {
            res.status(404).json({ message: 'Lead not found' });
            return;
        }

        await prisma.lead.delete({
            where: { id: req.params.id as string },
        });

        await logActivity({
            userId: req.user.id,
            tenantId: req.user.tenantId,
            entityType: 'LEAD',
            entityId: lead.id,
            action: 'DELETE',
            description: `Lead "${lead.name}" was removed.`,
        });

        res.json({ message: 'Lead removed' });
    } catch (error) {
        res.status(500).json({ message: error instanceof Error ? error.message : 'Server error' });
    }
};
