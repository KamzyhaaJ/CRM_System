export const calculateLeadScore = (lead: {
    email?: string | null;
    phone?: string | null;
    value?: number | null;
    status?: string | null;
    source?: string | null;
}): number => {
    let score = 20; // Base score

    // Contact info (trust factor)
    if (lead.email) score += 15;
    if (lead.phone) score += 15;

    // Value factor
    if (lead.value) {
        if (lead.value > 10000) score += 30;
        else if (lead.value > 5000) score += 20;
        else if (lead.value > 1000) score += 10;
    }

    // Status factor (intent)
    switch (lead.status) {
        case 'WON': score = 100; break;
        case 'QUALIFIED': score += 20; break;
        case 'CONTACTED': score += 10; break;
        case 'LOST': score = 0; break;
    }

    // Source factor
    if (lead.source === 'Referral') score += 10;
    if (lead.source === 'Website') score += 5;

    // Clamp score between 0 and 100
    return Math.min(100, Math.max(0, Math.round(score)));
};
