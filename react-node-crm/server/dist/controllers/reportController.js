import prisma from '../lib/db.js';
// @desc    Export leads as CSV
// @route   GET /api/reports/leads/csv
export const exportLeadsCSV = async (req, res) => {
    const user = req.user;
    try {
        const leads = await prisma.lead.findMany({
            where: { tenantId: user.tenantId },
            orderBy: { createdAt: 'desc' }
        });
        const header = 'Name,Email,Status,Value,Score,Source,Created At\n';
        const rows = leads.map((l) => `"${l.name}","${l.email || ''}","${l.status}","${l.value || 0}","${l.score || 0}","${l.source || ''}","${l.createdAt.toISOString()}"`).join('\n');
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename=leads-export.csv');
        res.status(200).send(header + rows);
    }
    catch (error) {
        res.status(500).json({ message: error instanceof Error ? error.message : 'Server error' });
    }
};
// @desc    Get Sales Report Data
// @route   GET /api/reports/sales
export const getSalesReport = async (req, res) => {
    const user = req.user;
    try {
        const stats = await prisma.lead.groupBy({
            by: ['status'],
            where: { tenantId: user.tenantId },
            _count: { _all: true },
            _sum: { value: true }
        });
        res.json(stats);
    }
    catch (error) {
        res.status(500).json({ message: error instanceof Error ? error.message : 'Server error' });
    }
};
//# sourceMappingURL=reportController.js.map