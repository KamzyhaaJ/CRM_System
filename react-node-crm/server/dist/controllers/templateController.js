import prisma from '../lib/db.js';
// @desc    Get all templates for tenant
// @route   GET /api/templates
export const getTemplates = async (req, res) => {
    const user = req.user;
    try {
        const templates = await prisma.emailTemplate.findMany({
            where: { tenantId: user.tenantId },
            orderBy: { createdAt: 'desc' }
        });
        res.json(templates);
    }
    catch (error) {
        res.status(500).json({ message: error instanceof Error ? error.message : 'Server error' });
    }
};
// @desc    Create a template
// @route   POST /api/templates
export const createTemplate = async (req, res) => {
    const { name, subject, body } = req.body;
    const user = req.user;
    try {
        const template = await prisma.emailTemplate.create({
            data: {
                name,
                subject,
                body,
                tenantId: user.tenantId
            }
        });
        res.status(201).json(template);
    }
    catch (error) {
        res.status(500).json({ message: error instanceof Error ? error.message : 'Server error' });
    }
};
// @desc    Update a template
// @route   PUT /api/templates/:id
export const updateTemplate = async (req, res) => {
    const { name, subject, body } = req.body;
    const user = req.user;
    try {
        const template = await prisma.emailTemplate.findFirst({
            where: { id: req.params.id, tenantId: user.tenantId }
        });
        if (!template) {
            res.status(404).json({ message: 'Template not found' });
            return;
        }
        const updated = await prisma.emailTemplate.update({
            where: { id: req.params.id },
            data: { name, subject, body }
        });
        res.json(updated);
    }
    catch (error) {
        res.status(500).json({ message: error instanceof Error ? error.message : 'Server error' });
    }
};
// @desc    Delete a template
// @route   DELETE /api/templates/:id
export const deleteTemplate = async (req, res) => {
    const user = req.user;
    try {
        const template = await prisma.emailTemplate.findFirst({
            where: { id: req.params.id, tenantId: user.tenantId }
        });
        if (!template) {
            res.status(404).json({ message: 'Template not found' });
            return;
        }
        await prisma.emailTemplate.delete({
            where: { id: req.params.id }
        });
        res.json({ message: 'Template removed' });
    }
    catch (error) {
        res.status(500).json({ message: error instanceof Error ? error.message : 'Server error' });
    }
};
//# sourceMappingURL=templateController.js.map