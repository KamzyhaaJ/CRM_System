import type { Request, Response } from 'express';
import prisma from '../lib/db.js';
import bcrypt from 'bcryptjs';
import generateToken from '../utils/generateToken.js';

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
export const authUser = async (req: Request, res: Response): Promise<void> => {
    const { email, password } = req.body;
    console.log(`Login attempt for email: ${email}`);

    try {
        const user = await prisma.user.findUnique({
            where: { email },
        });

        if (!user) {
            console.log(`User not found for email: ${email}`);
            res.status(401).json({ message: 'Invalid email or password' });
            return;
        }

        const isMatch = await bcrypt.compare(password, user.password);
        console.log(`Password match result for ${email}: ${isMatch}`);

        if (isMatch) {
            res.json({
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                tenantId: user.tenantId,
                token: generateToken(user.id, user.tenantId),
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        console.error(`Login error for ${email}:`, error);
        res.status(500).json({ message: error instanceof Error ? error.message : 'Server error' });
    }
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
export const registerUser = async (req: Request, res: Response): Promise<void> => {
    const { name, email, password, role, tenantId } = req.body;

    try {
        const userExists = await prisma.user.findUnique({
            where: { email },
        });

        if (userExists) {
            res.status(400).json({ message: 'User already exists' });
            return;
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = await prisma.user.create({
            data: {
                name,
                email,
                password: hashedPassword,
                role: role || 'SALES',
                tenantId: tenantId || null,
            },
        });

        if (user) {
            res.status(201).json({
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                tenantId: user.tenantId,
                token: generateToken(user.id, user.tenantId),
            });
        } else {
            res.status(400).json({ message: 'Invalid user data' });
        }
    } catch (error) {
        res.status(500).json({ message: error instanceof Error ? error.message : 'Server error' });
    }
};
// @desc    Get all users for tenant
// @route   GET /api/auth/users
// @access  Private/Admin
export const getUsers = async (req: Request, res: Response): Promise<void> => {
    const user = (req as any).user;
    try {
        const users = await prisma.user.findMany({
            where: { tenantId: user?.tenantId },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                createdAt: true,
            },
        });
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error instanceof Error ? error.message : 'Server error' });
    }
};

// @desc    Update user
// @route   PUT /api/auth/users/:id
// @access  Private/Admin
export const updateUser = async (req: Request, res: Response): Promise<void> => {
    const { name, email, role } = req.body;
    const currentUser = (req as any).user;
    const userId = req.params.id as string;
    const tenantId = currentUser?.tenantId as string | null | undefined;

    try {
        const userToUpdate = await prisma.user.findFirst({
            where: {
                id: userId,
                tenantId: tenantId ?? null
            },
        });

        if (!userToUpdate) {
            res.status(404).json({ message: 'User not found' });
            return;
        }

        const updatedUser = await prisma.user.update({
            where: { id: userId as string },
            data: {
                name: name || userToUpdate.name,
                email: email || userToUpdate.email,
                role: role || userToUpdate.role,
            },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                createdAt: true,
            },
        });

        res.json(updatedUser);
    } catch (error) {
        res.status(500).json({ message: error instanceof Error ? error.message : 'Server error' });
    }
};

// @desc    Delete user
// @route   DELETE /api/auth/users/:id
// @access  Private/Admin
export const deleteUser = async (req: Request, res: Response): Promise<void> => {
    const currentUser = (req as any).user;
    const userId = req.params.id as string;
    const tenantId = currentUser?.tenantId as string | null | undefined;

    try {
        const userToDelete = await prisma.user.findFirst({
            where: {
                id: userId,
                tenantId: tenantId ?? null
            },
        });

        if (!userToDelete) {
            res.status(404).json({ message: 'User not found' });
            return;
        }

        // Prevent admin from deleting themselves
        if (userToDelete.id === currentUser.id) {
            res.status(400).json({ message: 'You cannot delete yourself' });
            return;
        }

        await prisma.user.delete({
            where: { id: userId as string },
        });

        res.json({ message: 'User deleted' });
    } catch (error) {
        res.status(500).json({ message: error instanceof Error ? error.message : 'Server error' });
    }
};
