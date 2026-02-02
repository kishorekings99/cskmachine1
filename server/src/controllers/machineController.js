const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Register Machine (Super Admin)
const registerMachine = async (req, res) => {
    const { name, facilityId, configs } = req.body;

    try {
        const result = await prisma.$transaction(async (prisma) => {
            // 1. Create the machine
            const machine = await prisma.machine.create({
                data: {
                    name,
                    facilityId: parseInt(facilityId),
                    paymentEnabled: req.body.paymentEnabled || false,
                },
            });

            // 2. Determine configs to save
            let configsToCreate = [];

            if (configs && Array.isArray(configs) && configs.length > 0) {
                // Use provided configs
                configsToCreate = configs.map(cfg => ({
                    machineId: machine.id,
                    option: cfg.option,
                    decoctionTime: cfg.decoctionTime,
                    milkTime: cfg.milkTime,
                    milkReverseTime: cfg.milkReverseTime,
                    decoctionReverseTime: cfg.decoctionReverseTime,
                    milkDelayTime: cfg.milkDelayTime,
                    decoctionDelayTime: cfg.decoctionDelayTime,
                }));
            } else {
                // Use system defaults
                const systemConfigs = await prisma.systemConfig.findMany();
                configsToCreate = systemConfigs.map(cfg => ({
                    machineId: machine.id,
                    option: cfg.option,
                    decoctionTime: cfg.decoctionTime,
                    milkTime: cfg.milkTime,
                    milkReverseTime: cfg.milkReverseTime,
                    decoctionReverseTime: cfg.decoctionReverseTime,
                    milkDelayTime: cfg.milkDelayTime,
                    decoctionDelayTime: cfg.decoctionDelayTime,
                }));
            }

            // 3. Bulk create configs
            if (configsToCreate.length > 0) {
                await prisma.machineConfig.createMany({
                    data: configsToCreate,
                });
            }

            return machine;
        });

        res.status(201).json(result);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Update Machine Status (Lock/Unlock/Maintenance)
const updateMachineStatus = async (req, res) => {
    const { id } = req.params;
    const { status, lockStatus, maintenanceReason,paymentEnabled } = req.body;
    console.log('Update Machine Status Payload:', req.body);
    try {
        const machine = await prisma.machine.update({
            where: { id: parseInt(id) },
            data: {
                status,
                lockStatus,
                maintenanceReason,
                paymentEnabled,
            },
        });
        res.json(machine);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get Machines (Admin - Filter by Facility if Facility Admin)
const getMachines = async (req, res) => {
    const { facilityId } = req.query;
    const user = req.user;

    try {
        let where = {};
        if (user.role === 'FACILITY_ADMIN') {
            // Enforce facility check
            if (user.facilityId) {
                where.facilityId = user.facilityId;
            } else {
                return res.status(403).json({ message: 'No facility assigned' });
            }
        } else if (facilityId) {
            where.facilityId = parseInt(facilityId);
        }

        const machines = await prisma.machine.findMany({
            where,
            include: { facility: true },
        });
        res.json(machines);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get Single Machine by ID (Public/Protected)
const getMachineById = async (req, res) => {
    const { id } = req.params;

    try {
        const machine = await prisma.machine.findUnique({
            where: { id: parseInt(id) },
            include: { facility: true, configs: true },
        });

        if (!machine) {
            return res.status(404).json({ message: 'Machine not found' });
        }

        res.json(machine);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Update Machine Configuration
const updateMachineConfig = async (req, res) => {
    const { id } = req.params;
    const { configs } = req.body;

    try {
        await prisma.$transaction(async (prisma) => {
            // 1. Delete existing configs for this machine
            await prisma.machineConfig.deleteMany({
                where: { machineId: parseInt(id) }
            });

            // 2. Create new configs
            if (configs && Array.isArray(configs) && configs.length > 0) {
                 const configsToCreate = configs.map(cfg => ({
                    machineId: parseInt(id),
                    option: cfg.option,
                    decoctionTime: parseFloat(cfg.decoctionTime),
                    milkTime: parseFloat(cfg.milkTime),
                    milkReverseTime: parseFloat(cfg.milkReverseTime || 0),
                    decoctionReverseTime: parseFloat(cfg.decoctionReverseTime || 0),
                    milkDelayTime: parseFloat(cfg.milkDelayTime || 0),
                    decoctionDelayTime: parseFloat(cfg.decoctionDelayTime || 0),
                }));

                await prisma.machineConfig.createMany({
                    data: configsToCreate
                });
            }
        });

        res.json({ message: 'Configuration updated successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

const getSystemConfig = async (req, res) => {
    try {
        const configs = await prisma.systemConfig.findMany({
            orderBy: { option: 'asc' }
        });
        res.json(configs);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { registerMachine, updateMachineStatus, getMachines, getMachineById, getSystemConfig, updateMachineConfig };
