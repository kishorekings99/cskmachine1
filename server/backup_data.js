const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

async function backup() {
    console.log('Starting backup...');

    const users = await prisma.user.findMany();
    const facilities = await prisma.facility.findMany();
    const machines = await prisma.machine.findMany();
    const preferences = await prisma.preference.findMany();

    const data = {
        users,
        facilities,
        machines,
        preferences,
    };

    const backupPath = path.join(__dirname, 'data_backup.json');
    fs.writeFileSync(backupPath, JSON.stringify(data, null, 2));

    console.log(`Backup completed. Data saved to ${backupPath}`);
    console.log(`Users: ${users.length}`);
    console.log(`Facilities: ${facilities.length}`);
    console.log(`Machines: ${machines.length}`);
    console.log(`Preferences: ${preferences.length}`);
}

backup()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
