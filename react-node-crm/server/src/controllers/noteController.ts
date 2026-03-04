import type { Request, Response } from 'express';
import prisma from '../lib/db.js';
import { emitNotification } from '../lib/socket.js';

// @desc    Get notes for an entity
// @route   GET /api/notes/:entityType/:entityId
export const getNotes = async (req: Request, res: Response): Promise<void> => {
    const { entityType, entityId } = req.params;
    const user = (req as any).user;

    try {
        const notes = await prisma.note.findMany({
            where: {
                entityType: entityType as string,
                entityId: entityId as string,
                user: {
                    tenantId: user.tenantId as string
                }
            },
            include: {
                user: {
                    select: { id: true, name: true }
                }
            },
            orderBy: { createdAt: 'desc' }
        });
        res.json(notes);
    } catch (error) {
        res.status(500).json({ message: error instanceof Error ? error.message : 'Server error' });
    }
};

// @desc    Add a note
// @route   POST /api/notes
export const createNote = async (req: Request, res: Response): Promise<void> => {
    const { content, entityType, entityId } = req.body;
    const user = (req as any).user;

    try {
        const note = await prisma.note.create({
            data: {
                content,
                entityType,
                entityId,
                userId: user.id
            },
            include: {
                user: {
                    select: { id: true, name: true }
                }
            }
        });

        // Trigger Notification Logic
        let targetUserId: string | null = null;
        let entityName = '';

        if (entityType === 'TICKET') {
            const ticket = await prisma.ticket.findUnique({
                where: { id: entityId },
                select: { assignedTo: true, title: true }
            });
            targetUserId = ticket?.assignedTo || null;
            entityName = ticket?.title || 'Ticket';
        } else if (entityType === 'LEAD') {
            const lead = await prisma.lead.findUnique({
                where: { id: entityId },
                select: { ownerId: true, name: true }
            });
            targetUserId = lead?.ownerId || null;
            entityName = lead?.name || 'Lead';
        } else if (entityType === 'CONTACT') {
            const contact = await prisma.contact.findUnique({
                where: { id: entityId },
                select: { ownerId: true, name: true }
            });
            targetUserId = contact?.ownerId || null;
            entityName = contact?.name || 'Contact';
        }

        // Send notification if someone else added the note
        if (targetUserId && targetUserId !== user.id) {
            const notification = await prisma.notification.create({
                data: {
                    userId: targetUserId,
                    title: 'New Internal Note',
                    message: `${user.name} added a note to ${entityName}`,
                    type: 'INFO',
                    link: `/${entityType.toLowerCase()}s` // Should ideally link to specific detail
                }
            });
            emitNotification(targetUserId, notification);
        }

        res.status(201).json(note);
    } catch (error) {
        res.status(500).json({ message: error instanceof Error ? error.message : 'Server error' });
    }
};

// @desc    Delete a note
// @route   DELETE /api/notes/:id
export const deleteNote = async (req: Request, res: Response): Promise<void> => {
    const user = (req as any).user;

    try {
        const note = await prisma.note.findUnique({
            where: { id: req.params.id as string }
        });

        if (!note) {
            res.status(404).json({ message: 'Note not found' });
            return;
        }

        // Only creator or admin can delete
        if (note.userId !== user.id && user.role !== 'ADMIN') {
            res.status(403).json({ message: 'Not authorized' });
            return;
        }

        await prisma.note.delete({
            where: { id: req.params.id as string }
        });

        res.json({ message: 'Note removed' });
    } catch (error) {
        res.status(500).json({ message: error instanceof Error ? error.message : 'Server error' });
    }
};
