import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('Connecting to database...');
    try {
        const users = await prisma.user.findMany();
        console.log('Users found:', users.length);
        console.log(users);

        const admin = await prisma.user.findUnique({
            where: { email: 'admin@example.com' }
        });

        if (admin) {
            console.log('Admin user exists:', admin.email, admin.role);
        } else {
            console.log('Admin user does NOT exist.');
        }

    } catch (error) {
        console.error('Error connecting to DB:', error);
    }
}

main()
    .finally(async () => {
        await prisma.$disconnect();
    });
