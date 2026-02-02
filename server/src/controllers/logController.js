const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { database } = require('../config/firebase');
const { ref, set } = require("firebase/database");

const createUserLog = async (req, res) => {
    try {
        const { facilityId, machineId, option } = req.body;
        // userId and mobileNumber might come from req.user if authenticated, 
        // or be null if unauthenticated (anonymous kiosk user).
        
        let userId = null;
        let mobileNumber = req.body.mobileNumber || null;

        // If the request passed through authentication middleware and populate req.user
        if (req.user) {
            userId = req.user.id;
            // Fetch user to get mobile number if needed, or assume it's in req.user
            // Usually req.user from JWT has basic info. Let's fetch if needed or if req.user has it.
            // For now, let's assume we can fetch it if we have a userId.
            const user = await prisma.user.findUnique({
                where: { id: userId }
            });
            if (user) {
                mobileNumber = user.mobileNumber;
            }
        }

        // 1. Log the user action
        const log = await prisma.userLog.create({
            data: {
                facilityId: parseInt(facilityId),
                machineId: parseInt(machineId),
                option: parseInt(option),
                userId: userId,
                mobileNumber: mobileNumber,
            }
        });

        // 2. Fetch Machine Configuration for the selected option
        const machineConfig = await prisma.machineConfig.findFirst({
            where: {
                machineId: parseInt(machineId),
                option: parseInt(option)
            }
        });

        // 3. Send command to Firebase if config exists
        if (machineConfig) {
            console.log(`Sending command to Firebase for Machine ${machineId}, Option ${option}`);
            const commandRef = ref(database);
            
            // Construct the payload matching the ESP32 expectation
            const payload = {
                Decoction: {
                    decoction_bool: machineConfig.decoctionTime > 0,
                    decoction_time: machineConfig.decoctionTime,
                    decoction_reverse_time: machineConfig.decoctionReverseTime || 0,
                    decoction_delay_time: machineConfig.decoctionDelayTime || 0,
                },
                Milk: {
                    milk_bool: machineConfig.milkTime > 0,
                    milk_time: machineConfig.milkTime,
                    milk_reverse_time: machineConfig.milkReverseTime || 0,
                    milk_delay_time: machineConfig.milkDelayTime || 0,
                }
            };

            await set(commandRef, payload);
        } else {
            console.warn(`No configuration found for Machine ${machineId}, Option ${option}`);
        }

        res.status(201).json(log);
    } catch (error) {
        console.error('Error creating user log:', error);
        res.status(500).json({ message: 'Error creating user log' });
    }
};

module.exports = {
    createUserLog
};
