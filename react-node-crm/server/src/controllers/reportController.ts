import type { Request, Response } from 'express';
import prisma from '../lib/db.js';
import PDFDocument from 'pdfkit';

// @desc    Export leads as CSV
// @route   GET /api/reports/leads/csv
export const exportLeadsCSV = async (req: Request, res: Response): Promise<void> => {
    const user = (req as any).user;
    try {
        const leads = await prisma.lead.findMany({
            where: { tenantId: user.tenantId },
            orderBy: { createdAt: 'desc' }
        });

        const header = 'Name,Email,Status,Value,Score,Source,Created At\n';
        const rows = leads.map((l: any) =>
            `"${l.name}","${l.email || ''}","${l.status}","${l.value || 0}","${l.score || 0}","${l.source || ''}","${l.createdAt.toISOString()}"`
        ).join('\n');

        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename=leads-export.csv');
        res.status(200).send(header + rows);
    } catch (error) {
        res.status(500).json({ message: error instanceof Error ? error.message : 'Server error' });
    }
};

// @desc    Get Sales Report Data
// @route   GET /api/reports/sales
export const getSalesReport = async (req: Request, res: Response): Promise<void> => {
    const user = (req as any).user;
    try {
        const stats = await prisma.lead.groupBy({
            by: ['status'],
            where: { tenantId: user.tenantId },
            _count: { _all: true },
            _sum: { value: true }
        });
        res.json(stats);
    } catch (error) {
        res.status(500).json({ message: error instanceof Error ? error.message : 'Server error' });
    }
};

// @desc    Export leads as PDF
// @route   GET /api/reports/leads/pdf
export const exportLeadsPDF = async (req: Request, res: Response): Promise<void> => {
    const user = (req as any).user;
    console.log(`Starting PDF export for tenant: ${user?.tenantId}`);
    try {
        const leads = await prisma.lead.findMany({
            where: { tenantId: user.tenantId },
            orderBy: { createdAt: 'desc' }
        });

        console.log(`Found ${leads.length} leads to export`);

        const doc = new PDFDocument({ margin: 30, size: 'A4' });

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename=leads_report.pdf');

        doc.pipe(res);

        // Header
        doc.fontSize(20).text('Leads Management Report', { align: 'center' });
        doc.moveDown();
        doc.fontSize(10).text(`Generated on: ${new Date().toLocaleString()}`, { align: 'right' });
        doc.moveDown();

        // Table Header
        const startX = 30;
        let currentY = doc.y;

        doc.fontSize(10).font('Helvetica-Bold');
        doc.text('Name', startX, currentY);
        doc.text('Email', startX + 150, currentY);
        doc.text('Status', startX + 300, currentY);
        doc.text('Value', startX + 400, currentY);
        doc.text('Score', startX + 480, currentY);

        currentY += 20;
        doc.moveTo(startX, currentY - 5).lineTo(560, currentY - 5).stroke();
        doc.font('Helvetica');

        // Rows
        leads.forEach((lead, index) => {
            if (currentY > 750) {
                doc.addPage();
                currentY = 50;
            }
            doc.text(lead.name.substring(0, 25), startX, currentY);
            doc.text((lead.email || '-').substring(0, 30), startX + 150, currentY);
            doc.text(lead.status, startX + 300, currentY);
            doc.text(`$${(lead.value || 0).toLocaleString()}`, startX + 400, currentY);
            doc.text((lead.score || 0).toString(), startX + 480, currentY);
            currentY += 20;
        });

        doc.end();
        console.log('PDF export completed successfully');
    } catch (error) {
        console.error('PDF Export Error:', error);
        res.status(500).json({ message: 'Failed to generate PDF' });
    }
};
