import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

console.log('Attempting to instantiate PrismaClient...');
try {
    const prisma = new PrismaClient();
    console.log('PrismaClient instantiated successfully.');

    console.log('DATABASE_URL starts with:', process.env.DATABASE_URL?.substring(0, 20));

    console.log('Attempting to connect...');
    await prisma.$connect();
    console.log('Connected successfully.');

    await prisma.$disconnect();
} catch (error: any) {
    console.log('--- ERROR START ---');
    console.log('Error Name:', error.name);
    console.log('Error Message:', error.message);
    if (error.code) console.log('Error Code:', error.code);
    console.log('--- ERROR END ---');
}
