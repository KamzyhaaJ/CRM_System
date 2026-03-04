const { PrismaClient } = require('@prisma/client');

console.log('Attempting to instantiate PrismaClient (CJS)...');
try {
    const prisma = new PrismaClient();
    console.log('Success');
} catch (e) {
    console.log('Error:', e.message);
}
