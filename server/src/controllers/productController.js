const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Standard Options (Hardcoded as per requirements)
const STANDARD_OPTIONS = [
    { id: 1, decoction: 5, milk: 10 },
    { id: 2, decoction: 5.5, milk: 9.5 },
    { id: 3, decoction: 6, milk: 9 },
    { id: 4, decoction: 6.5, milk: 8.5 },
    { id: 5, decoction: 7, milk: 8 },
    { id: 6, decoction: 7.5, milk: 7.5 },
    { id: 7, decoction: 8, milk: 7 },
];

// Get Standard Recipes
const getRecipes = (req, res) => {
    res.json(STANDARD_OPTIONS);
};

// Save User Preference
const savePreference = async (req, res) => {
    const { decoctionLevel, presetName } = req.body;
    const userId = req.user.id;

    if (decoctionLevel < 1 || decoctionLevel > 7) {
        return res.status(400).json({ message: 'Invalid decoction level' });
    }

    try {
        const preference = await prisma.preference.create({
            data: {
                userId,
                decoctionLevel,
                presetName,
            },
        });
        res.status(201).json(preference);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get User Preferences
const getUserPreferences = async (req, res) => {
    const userId = req.user.id;

    try {
        const preferences = await prisma.preference.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
            take: 5, // Last 5 preferences
        });
        res.json(preferences);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { getRecipes, savePreference, getUserPreferences };
