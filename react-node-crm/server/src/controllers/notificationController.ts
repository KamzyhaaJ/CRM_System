import type { Request, Response } from 'express';
import prisma from '../lib/db.js';

export const getNotifications = async (req: Request, res: Response): Promise<void> => {
    const user = (req as any).user;
    try {
        const notifications = await prisma.notification.findMany({
            where: { userId: user.id },
            orderBy: { createdAt: 'desc' },
            take: 20
        });
        res.json(notifications);
    } catch (error) {
        res.status(500).json({ message: error instanceof Error ? error.message : 'Server error' });
    }
};

export const markAsRead = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    try {
        await prisma.notification.update({
            where: { id: id as string },
            data: { read: true }
        });
        res.json({ message: 'Notification marked as read' });
    } catch (error) {
        res.status(500).json({ message: error instanceof Error ? error.message : 'Server error' });
    }
};

export const markAllAsRead = async (req: Request, res: Response): Promise<void> => {
    const user = (req as any).user;
    try {
        await prisma.notification.updateMany({
            where: { userId: user.id, read: false },
            data: { read: true }
        });
        res.json({ message: 'All notifications marked as read' });
    } catch (error) {
        res.status(500).json({ message: error instanceof Error ? error.message : 'Server error' });
    }
};
