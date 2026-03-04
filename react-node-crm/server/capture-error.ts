import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import fs from 'fs';

try {
    const prisma = new PrismaClient();
    console.log('Success');
} catch (e: any) {
    const errorInfo = {
        name: e.name,
        message: e.message,
        stack: e.stack,
        code: e.code,
        clientVersion: e.clientVersion
    };
    fs.writeFileSync('error_details.json', JSON.stringify(errorInfo, null, 2));
}
