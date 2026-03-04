import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    const adminEmail = 'admin@example.com';
    const adminPassword = 'password123';

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(adminPassword, salt);

    const admin = await prisma.user.upsert({
        where: { email: adminEmail },
        update: {
             password: hashedPassword
        },
        create: {
            email: adminEmail,
            name: 'Admin User',
            password: hashedPassword,
            role: 'ADMIN',
        },
    });

    console.log({ admin });

    // Create some sample leads
    await prisma.lead.createMany({
        data: [
            { name: 'John Doe', email: 'john@example.com', status: 'NEW', ownerId: admin.id },
            { name: 'Jane Smith', email: 'jane@example.com', status: 'CONTACTED', ownerId: admin.id },
            { name: 'Bob Wilson', email: 'bob@example.com', status: 'QUALIFIED', ownerId: admin.id },
        ],
        skipDuplicates: true,
    });

    console.log('Seed data created successfully!');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
