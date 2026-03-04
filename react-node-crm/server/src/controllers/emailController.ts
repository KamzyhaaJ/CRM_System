import type { Request, Response } from 'express';
import prisma from '../lib/db.js';
import { logActivity } from '../utils/activityLogger.js';

// @desc    Send a simulated email
// @route   POST /api/emails/send
// @access  Private
export const sendEmail = async (req: Request, res: Response): Promise<void> => {
    const { subject, body, sentTo, entityId, entityType } = req.body;
    const user = (req as any).user;

    try {
        const email = await prisma.email.create({
            data: {
                subject,
                body,
                sentTo,
                sentById: user.id,
                tenantId: user.tenantId,
                entityId,
                entityType,
            },
        });

        // Log this as an activity
        await logActivity({
            userId: user.id,
            tenantId: user.tenantId,
            entityType: entityType || 'CONTACT',
            entityId: entityId || 'N/A',
            action: 'UPDATE',
            description: `Email sent to ${sentTo}: "${subject}"`,
        });

        res.status(201).json({ message: 'Email sent successfully', email });
    } catch (error) {
        res.status(500).json({ message: error instanceof Error ? error.message : 'Server error' });
    }
};

// @desc    Get sent emails
// @route   GET /api/emails
// @access  Private
export const getSentEmails = async (req: Request, res: Response): Promise<void> => {
    const user = (req as any).user;
    try {
        const emails = await prisma.email.findMany({
            where: { tenantId: user?.tenantId },
            orderBy: { createdAt: 'desc' },
            include: {
                sender: {
                    select: { name: true, email: true }
                }
            }
        });
        res.json(emails);
    } catch (error) {
        res.status(500).json({ message: error instanceof Error ? error.message : 'Server error' });
    }
};
