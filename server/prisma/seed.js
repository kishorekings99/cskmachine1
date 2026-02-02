const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
    const email = 'admin@example.com';
    const password = 'password123';
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.upsert({
        where: { email },
        update: {},
        create: {
            email,
            password: hashedPassword,
            name: 'Super Admin',
            role: 'SUPER_ADMIN',
        },
    });

    console.log({ user });

    const configs = [
        { option: 1, decoctionTime: 5, milkTime: 10 },
        { option: 2, decoctionTime: 5.5, milkTime: 9.5 },
        { option: 3, decoctionTime: 6, milkTime: 9 },
        { option: 4, decoctionTime: 6.5, milkTime: 8.5 },
        { option: 5, decoctionTime: 7, milkTime: 8 },
        { option: 6, decoctionTime: 7.5, milkTime: 7.5 },
        { option: 7, decoctionTime: 8, milkTime: 7 },
        
    ];

    for (const config of configs) {
        await prisma.systemConfig.upsert({
            where: { option: config.option },
            update: config,
            create: config,
        });
    }
    console.log('System configs seeded');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
