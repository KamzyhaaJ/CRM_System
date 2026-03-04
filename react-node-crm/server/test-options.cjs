const { PrismaClient } = require('@prisma/client');

console.log('Attempting to instantiate PrismaClient with options...');
try {
    const prisma = new PrismaClient({ log: ['info'] });
    console.log('Success');
} catch (e) {
    console.log('Error:', e.message);
}
