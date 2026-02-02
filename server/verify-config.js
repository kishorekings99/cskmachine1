const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    try {
        if (!prisma.systemConfig) {
            console.error('ERROR: prisma.systemConfig is undefined');
            return;
        }
        const count = await prisma.systemConfig.count();
        console.log('COUNT:', count);
        const all = await prisma.systemConfig.findMany({ orderBy: { option: 'asc' }});
        console.log('DATA:', JSON.stringify(all, null, 2));
    } catch (e) {
        console.error('EXCEPTION:', e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
