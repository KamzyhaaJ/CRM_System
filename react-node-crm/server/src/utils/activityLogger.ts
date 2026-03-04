import prisma from '../lib/db.js';

interface ActivityParams {
    userId: string;
    tenantId: string | null;
    entityType: 'LEAD' | 'CONTACT' | 'OPPORTUNITY' | 'TICKET';
    entityId: string;
    action: 'CREATE' | 'UPDATE' | 'DELETE' | 'STATUS_CHANGE';
    description: string;
}

export const logActivity = async (params: ActivityParams) => {
    try {
        await prisma.activity.create({
            data: {
                userId: params.userId,
                tenantId: params.tenantId,
                entityType: params.entityType,
                entityId: params.entityId,
                action: params.action,
                description: params.description,
            },
        });
    } catch (error) {
        console.error('Failed to log activity:', error);
    }
};
