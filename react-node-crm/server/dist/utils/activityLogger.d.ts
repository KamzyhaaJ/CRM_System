interface ActivityParams {
    userId: string;
    tenantId: string | null;
    entityType: 'LEAD' | 'CONTACT' | 'OPPORTUNITY' | 'TICKET';
    entityId: string;
    action: 'CREATE' | 'UPDATE' | 'DELETE' | 'STATUS_CHANGE';
    description: string;
}
export declare const logActivity: (params: ActivityParams) => Promise<void>;
export {};
//# sourceMappingURL=activityLogger.d.ts.map