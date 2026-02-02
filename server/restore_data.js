const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

async function restore() {
    console.log('Starting restore...');

    const backupPath = path.join(__dirname, 'data_backup.json');
    if (!fs.existsSync(backupPath)) {
        throw new Error('Backup file not found');
    }

    const data = JSON.parse(fs.readFileSync(backupPath, 'utf8'));

    // Restore in order of dependencies
    // 1. Users
    if (data.users && data.users.length > 0) {
        console.log(`Restoring ${data.users.length} users...`);
        await prisma.user.createMany({
            data: data.users,
            skipDuplicates: true,
        });
    }

    // 2. Facilities
    if (data.facilities && data.facilities.length > 0) {
        console.log(`Restoring ${data.facilities.length} facilities...`);
        await prisma.facility.createMany({
            data: data.facilities,
            skipDuplicates: true,
        });
    }

    // 3. Machines
    if (data.machines && data.machines.length > 0) {
        console.log(`Restoring ${data.machines.length} machines...`);
        await prisma.machine.createMany({
            data: data.machines,
            skipDuplicates: true,
        });
    }

    // 4. Preferences
    if (data.preferences && data.preferences.length > 0) {
        console.log(`Restoring ${data.preferences.length} preferences...`);
        await prisma.preference.createMany({
            data: data.preferences,
            skipDuplicates: true,
        });
    }

    console.log('Restore completed successfully.');
}

restore()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
