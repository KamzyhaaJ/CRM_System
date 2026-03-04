import type { Request, Response } from 'express';
import prisma from '../lib/db.js';
import { logActivity } from '../utils/activityLogger.js';

// @desc    Create a new contact
// @route   POST /api/contacts
// @access  Private
export const createContact = async (req: Request, res: Response): Promise<void> => {
    const { name, email, phone, jobTitle } = req.body;
    const user = (req as any).user;

    try {
        const contact = await prisma.contact.create({
            data: {
                name,
                email,
                phone,
                jobTitle,
                ownerId: user?.id,
                tenantId: user?.tenantId,
            },
        });

        await logActivity({
            userId: user.id,
            tenantId: user.tenantId,
            entityType: 'CONTACT',
            entityId: contact.id,
            action: 'CREATE',
            description: `Contact "${contact.name}" was created.`,
        });

        res.status(201).json(contact);
    } catch (error) {
        res.status(500).json({ message: error instanceof Error ? error.message : 'Server error' });
    }
};

// @desc    Get all contacts
// @route   GET /api/contacts
// @access  Private
export const getContacts = async (req: Request, res: Response): Promise<void> => {
    const user = (req as any).user;
    try {
        const query: any = {
            tenantId: user?.tenantId,
        };

        if (user?.role === 'SALES') {
            query.ownerId = user.id;
        }

        const contacts = await prisma.contact.findMany({
            where: query,
            include: {
                owner: {
                    select: { id: true, name: true, email: true },
                },
            },
            orderBy: { name: 'asc' },
        });
        res.json(contacts);
    } catch (error) {
        res.status(500).json({ message: error instanceof Error ? error.message : 'Server error' });
    }
};

// @desc    Get contact by ID
// @route   GET /api/contacts/:id
// @access  Private
export const getContactById = async (req: Request, res: Response): Promise<void> => {
    const user = (req as any).user;
    try {
        const contact = await prisma.contact.findFirst({
            where: {
                id: req.params.id as string,
                tenantId: user?.tenantId,
            },
            include: {
                owner: {
                    select: { id: true, name: true },
                },
            },
        });

        if (contact) {
            res.json(contact);
        } else {
            res.status(404).json({ message: 'Contact not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error instanceof Error ? error.message : 'Server error' });
    }
};

// @desc    Update contact
// @route   PUT /api/contacts/:id
// @access  Private
export const updateContact = async (req: Request, res: Response): Promise<void> => {
    const user = (req as any).user;
    try {
        const contact = await prisma.contact.findFirst({
            where: {
                id: req.params.id as string,
                tenantId: user?.tenantId,
            },
        });

        if (!contact) {
            res.status(404).json({ message: 'Contact not found' });
            return;
        }

        const updatedContact = await prisma.contact.update({
            where: { id: req.params.id as string },
            data: req.body,
        });

        await logActivity({
            userId: user.id,
            tenantId: user.tenantId,
            entityType: 'CONTACT',
            entityId: updatedContact.id,
            action: 'UPDATE',
            description: `Contact "${updatedContact.name}" was updated.`,
        });

        res.json(updatedContact);
    } catch (error) {
        res.status(500).json({ message: error instanceof Error ? error.message : 'Server error' });
    }
};

// @desc    Delete contact
// @route   DELETE /api/contacts/:id
// @access  Private
export const deleteContact = async (req: Request, res: Response): Promise<void> => {
    const user = (req as any).user;
    try {
        const contact = await prisma.contact.findFirst({
            where: {
                id: req.params.id as string,
                tenantId: user?.tenantId,
            },
        });

        if (!contact) {
            res.status(404).json({ message: 'Contact not found' });
            return;
        }

        await prisma.contact.delete({
            where: { id: req.params.id as string },
        });

        await logActivity({
            userId: user.id,
            tenantId: user.tenantId,
            entityType: 'CONTACT',
            entityId: contact.id,
            action: 'DELETE',
            description: `Contact "${contact.name}" was removed.`,
        });

        res.json({ message: 'Contact removed' });
    } catch (error) {
        res.status(500).json({ message: error instanceof Error ? error.message : 'Server error' });
    }
};
