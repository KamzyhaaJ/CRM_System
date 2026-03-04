import prisma from '../lib/db.js';
import { logActivity } from '../utils/activityLogger.js';
import csv from 'csv-parser';
import fs from 'fs';
import path from 'path';
// @desc    Create a new lead
// @route   POST /api/leads
// @access  Private
export const createLead = async (req, res) => {
    const { name, email, phone, source, value, status } = req.body;
    try {
        const lead = await prisma.lead.create({
            data: {
                name,
                email,
                phone,
                source,
                value,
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
    }
    catch (error) {
        res.status(500).json({ message: error instanceof Error ? error.message : 'Server error' });
    }
};
// @desc    Get all leads
// @route   GET /api/leads
// @access  Private
export const getLeads = async (req, res) => {
    try {
        const query = {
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
    }
    catch (error) {
        res.status(500).json({ message: error instanceof Error ? error.message : 'Server error' });
    }
};
// @desc    Get lead by ID
// @route   GET /api/leads/:id
// @access  Private
export const getLeadById = async (req, res) => {
    try {
        const lead = await prisma.lead.findFirst({
            where: {
                id: req.params.id,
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
        }
        else {
            res.status(404).json({ message: 'Lead not found' });
        }
    }
    catch (error) {
        res.status(500).json({ message: error instanceof Error ? error.message : 'Server error' });
    }
};
// @desc    Update lead
// @route   PUT /api/leads/:id
// @access  Private
export const updateLead = async (req, res) => {
    try {
        const lead = await prisma.lead.findFirst({
            where: {
                id: req.params.id,
                tenantId: req.user?.tenantId,
            },
        });
        if (!lead) {
            res.status(404).json({ message: 'Lead not found' });
            return;
        }
        const updatedLead = await prisma.lead.update({
            where: { id: req.params.id },
            data: req.body,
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
    }
    catch (error) {
        res.status(500).json({ message: error instanceof Error ? error.message : 'Server error' });
    }
};
// @desc    Delete lead
// @route   DELETE /api/leads/:id
// @access  Private
export const deleteLead = async (req, res) => {
    try {
        const lead = await prisma.lead.findFirst({
            where: {
                id: req.params.id,
                tenantId: req.user?.tenantId,
            },
        });
        if (!lead) {
            res.status(404).json({ message: 'Lead not found' });
            return;
        }
        await prisma.lead.delete({
            where: { id: req.params.id },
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
    }
    catch (error) {
        res.status(500).json({ message: error instanceof Error ? error.message : 'Server error' });
    }
};
// @desc    Import leads from CSV
// @route   POST /api/leads/import
// @access  Private
export const importLeads = async (req, res) => {
    const user = req.user;
    const file = req.file;
    if (!file) {
        res.status(400).json({ message: 'Please upload a CSV file' });
        return;
    }
    const leads = [];
    const filePath = file.path;
    fs.createReadStream(filePath)
        .pipe(csv())
        .on('data', (data) => {
        // Basic mapping - matches export format
        leads.push({
            name: data.Name || data.name || 'Unknown',
            email: data.Email || data.email || null,
            phone: data.Phone || data.phone || null,
            status: (data.Status || data.status || 'NEW').toUpperCase(),
            value: parseFloat(data.Value || data.value || '0'),
            source: data.Source || data.source || 'CSV Import',
            tenantId: user.tenantId,
            ownerId: user.id
        });
    })
        .on('end', async () => {
        try {
            // Batch create leads
            await prisma.lead.createMany({
                data: leads
            });
            await logActivity({
                userId: user.id,
                tenantId: user.tenantId,
                entityType: 'LEAD',
                entityId: 'BATCH_IMPORT',
                action: 'CREATE',
                description: `Imported ${leads.length} leads from CSV.`,
            });
            // Cleanup file
            fs.unlinkSync(filePath);
            res.status(201).json({ message: `Successfully imported ${leads.length} leads` });
        }
        catch (error) {
            console.error('Import error:', error);
            if (fs.existsSync(filePath))
                fs.unlinkSync(filePath);
            res.status(500).json({ message: 'Failed to process CSV data' });
        }
    })
        .on('error', (error) => {
        console.error('CSV parse error:', error);
        if (fs.existsSync(filePath))
            fs.unlinkSync(filePath);
        res.status(500).json({ message: 'Error reading CSV file' });
    });
};
//# sourceMappingURL=leadController.js.map