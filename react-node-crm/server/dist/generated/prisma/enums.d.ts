export declare const Role: {
    readonly ADMIN: "ADMIN";
    readonly MANAGER: "MANAGER";
    readonly SALES: "SALES";
    readonly SUPPORT: "SUPPORT";
};
export type Role = (typeof Role)[keyof typeof Role];
export declare const LeadStatus: {
    readonly NEW: "NEW";
    readonly CONTACTED: "CONTACTED";
    readonly QUALIFIED: "QUALIFIED";
    readonly LOST: "LOST";
    readonly WON: "WON";
};
export type LeadStatus = (typeof LeadStatus)[keyof typeof LeadStatus];
export declare const TicketStatus: {
    readonly OPEN: "OPEN";
    readonly IN_PROGRESS: "IN_PROGRESS";
    readonly RESOLVED: "RESOLVED";
    readonly CLOSED: "CLOSED";
};
export type TicketStatus = (typeof TicketStatus)[keyof typeof TicketStatus];
export declare const TicketPriority: {
    readonly LOW: "LOW";
    readonly MEDIUM: "MEDIUM";
    readonly HIGH: "HIGH";
};
export type TicketPriority = (typeof TicketPriority)[keyof typeof TicketPriority];
//# sourceMappingURL=enums.d.ts.map