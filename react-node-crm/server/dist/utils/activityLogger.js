import prisma from '../lib/db.js';
export const logActivity = async (params) => {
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
    }
    catch (error) {
        console.error('Failed to log activity:', error);
    }
};
//# sourceMappingURL=activityLogger.js.map