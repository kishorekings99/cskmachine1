const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    console.log('Starting verification...');
    
    // 1. Get or create a dummy facility
    let facility = await prisma.facility.findFirst();
    if (!facility) {
        facility = await prisma.facility.create({
            data: { name: 'Test Facility', location: 'Test Location' }
        });
        console.log('Created dummy facility:', facility.id);
    }

    const machineName = `Test Machine ${Date.now()}`;
    const customConfigs = [
        { option: 1, decoctionTime: 10, milkTime: 20, milkReverseTime: 1, decoctionReverseTime: 1, milkDelayTime: 0, decoctionDelayTime: 0 },
        // Skip other options to see if we handled partials? 
        // Controller logic handles EITHER "all provided configs" OR "all system defaults".
        // The frontend sends the filtered list.
        // My controller code says:
        // if (configs && configs.length > 0) -> Use provided configs.
        // So if I send 1 config, it should create 1 config.
    ];

    console.log(`Creating machine "${machineName}" with 1 custom config...`);

    // Simulate Controller Transaction Logic
    try {
        const result = await prisma.$transaction(async (tx) => {
            const machine = await tx.machine.create({
                data: {
                    name: machineName,
                    facilityId: facility.id,
                    paymentEnabled: true,
                },
            });

            const configsToCreate = customConfigs.map(cfg => ({
                machineId: machine.id,
                option: cfg.option,
                decoctionTime: cfg.decoctionTime,
                milkTime: cfg.milkTime,
                milkReverseTime: cfg.milkReverseTime,
                decoctionReverseTime: cfg.decoctionReverseTime,
                milkDelayTime: cfg.milkDelayTime,
                decoctionDelayTime: cfg.decoctionDelayTime,
            }));

            if (configsToCreate.length > 0) {
                await tx.machineConfig.createMany({
                    data: configsToCreate,
                });
            }
            return machine;
        });

        console.log('Machine created with ID:', result.id);

        // Verify Configs
        const savedConfigs = await prisma.machineConfig.findMany({
            where: { machineId: result.id }
        });

        console.log('Saved Configs Count:', savedConfigs.length);
        console.log('Saved Configs:', savedConfigs);

        if (savedConfigs.length === 1 && savedConfigs[0].decoctionTime === 10) {
            console.log('SUCCESS: Machine config verified.');
        } else {
            console.error('FAILURE: Configs do not match expected values.');
        }

        // Cleanup
        await prisma.machineConfig.deleteMany({ where: { machineId: result.id } });
        await prisma.machine.delete({ where: { id: result.id } });
        console.log('Cleanup completed.');

    } catch (e) {
        console.error('Error during transaction details:');
        console.error(e.message);
        if (e.meta) console.error(e.meta);
    } finally {
        await prisma.$disconnect();
    }
}

main();
