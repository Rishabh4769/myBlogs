const jwt = require('jsonwebtoken');
const User = require('../models/user');

/**
 * POST /api/nx7-panel/auth
 * Validates the admin password, ensures an admin User record exists in DB,
 * and returns a signed JWT with id + username so blog creation works correctly.
 */
const loginAdmin = async (req, res) => {
    const adminPassword = process.env.ADMIN_PASSWORD;
    const jwtSecret    = process.env.JWT_SECRET;
    const jwtExpiresIn = process.env.JWT_EXPIRES_IN || '7d';

    if (!adminPassword || !jwtSecret) {
        return res.status(500).json({ message: 'Admin authentication is not configured.' });
    }

    const { password } = req.body;
    if (!password) {
        return res.status(400).json({ message: 'Password is required.' });
    }
    if (password !== adminPassword) {
        return res.status(401).json({ message: 'Invalid credentials.' });
    }

    try {
        // Ensure an admin user record exists in the DB (upsert on first login)
        let adminUser = await User.findOne({ role: 'admin' });

        if (!adminUser) {
            adminUser = await User.create({
                username: process.env.ADMIN_USERNAME || 'admin',
                email:    process.env.ADMIN_EMAIL    || 'admin@cyberblogs.local',
                password: adminPassword,   // will be hashed by pre-save hook
                role:     'admin',
                bio:      'Site administrator',
            });
        }

        const token = jwt.sign(
            { id: adminUser._id.toString(), role: 'admin', username: adminUser.username },
            jwtSecret,
            { expiresIn: jwtExpiresIn }
        );

        return res.status(200).json({
            token,
            user: {
                id:        adminUser._id,
                username:  adminUser.username,
                email:     adminUser.email,
                role:      'admin',
                bio:       adminUser.bio,
                createdAt: adminUser.createdAt,
            },
        });
    } catch (err) {
        console.error('Admin login error:', err);
        return res.status(500).json({ message: 'Login failed. Please try again.' });
    }
};

module.exports = { loginAdmin };
