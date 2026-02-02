const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const prisma = new PrismaClient();

const generateToken = (user) => {
    return jwt.sign(
        { id: user.id, role: user.role, facilityId: user.facilityId },
        process.env.JWT_SECRET || 'default_secret',
        { expiresIn: '30d' }
    );
};

// Admin Login (Super Admin & Facility Admin)
const login = async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await prisma.user.findUnique({
            where: { email },
        });

        if (!user || (user.role !== 'SUPER_ADMIN' && user.role !== 'FACILITY_ADMIN')) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const token = generateToken(user);
        res.json({
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            facilityId: user.facilityId,
            token,
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// End User Login (Mobile Number)
const userLogin = async (req, res) => {
    const { mobile } = req.body;

    if (!mobile) {
        return res.status(400).json({ message: 'Mobile number is required' });
    }

    try {
        let user = await prisma.user.findUnique({
            where: { mobile },
        });

        if (!user) {
            // Create new user if not exists
            user = await prisma.user.create({
                data: {
                    mobile,
                    role: 'END_USER',
                    name: 'Guest', // Can be updated later
                },
            });
        }

        const token = generateToken(user);
        res.json({
            id: user.id,
            mobile: user.mobile,
            role: user.role,
            token,
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { login, userLogin };
