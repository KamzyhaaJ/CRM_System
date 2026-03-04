import * as PrismaAll from '@prisma/client';
import PrismaDefault from '@prisma/client';
console.log('PrismaAll keys:', Object.keys(PrismaAll));
console.log('PrismaDefault type:', typeof PrismaDefault);
if (PrismaDefault)
    console.log('PrismaDefault keys:', Object.keys(PrismaDefault));
try {
    const { PrismaClient } = PrismaAll;
    console.log('PrismaClient from All:', !!PrismaClient);
}
catch (e) {
    console.log('Error destructuring All:', e);
}
try {
    const { PrismaClient } = PrismaDefault;
    console.log('PrismaClient from Default:', !!PrismaClient);
}
catch (e) {
    console.log('Error destructuring Default:', e);
}
//# sourceMappingURL=test-prisma.js.map