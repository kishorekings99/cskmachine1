const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Create Facility (Super Admin)
const createFacility = async (req, res) => {
    const { name, location } = req.body;

    try {
        const facility = await prisma.facility.create({
            data: {
                name,
                location,
            },
        });
        res.status(201).json(facility);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get All Facilities (Super Admin)
const getFacilities = async (req, res) => {
    try {
        const facilities = await prisma.facility.findMany({
            include: {
                _count: {
                    select: { machines: true },
                },
            },
        });
        res.json(facilities);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { createFacility, getFacilities };
