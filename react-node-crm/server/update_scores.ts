import prisma from './src/lib/db.js';
import { calculateLeadScore } from './src/utils/aiScorer.js';

async function updateAllScores() {
    console.log('Starting score update...');
    const leads = await prisma.lead.findMany();

    for (const lead of leads) {
        const score = calculateLeadScore(lead);
        await prisma.lead.update({
            where: { id: lead.id },
            data: { score }
        });
        console.log(`Updated lead ${lead.name} with score ${score}`);
    }

    console.log('Finished updating scores.');
    process.exit(0);
}

updateAllScores().catch(err => {
    console.error(err);
    process.exit(1);
});
