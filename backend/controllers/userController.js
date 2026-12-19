const jwt = require('jsonwebtoken');
const validator = require('validator');
const User = require('../models/user');

const signToken = (payload) =>
    jwt.sign(payload, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    });

// ── POST /api/users/signup ────────────────────────────────────────────────────
const signup = async (req, res) => {
    try {
        const { username, email, password, bio } = req.body;

        // Basic validation
        if (!username || !email || !password) {
            return res.status(400).json({ message: 'Username, email, and password are required.' });
        }

        if (!validator.isEmail(email)) {
            return res.status(400).json({ message: 'Please provide a valid email address.' });
        }

        if (password.length < 6) {
            return res.status(400).json({ message: 'Password must be at least 6 characters.' });
        }

        // Check duplicates
        const existing = await User.findOne({
            $or: [
                { email: email.toLowerCase().trim() },
                { username: username.trim() },
            ],
        });

        if (existing) {
            const field = existing.email === email.toLowerCase().trim() ? 'Email' : 'Username';
            return res.status(409).json({ message: `${field} is already taken.` });
        }

        const user = await User.create({
            username: username.trim(),
            email: email.toLowerCase().trim(),
            password,
            bio: bio?.trim() || '',
        });

        const token = signToken({ id: user._id, role: user.role, username: user.username });

        return res.status(201).json({
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                role: user.role,
                bio: user.bio,
                createdAt: user.createdAt,
            },
        });
    } catch (err) {
        // Mongoose duplicate key
        if (err.code === 11000) {
            const field = Object.keys(err.keyPattern)[0];
            return res.status(409).json({ message: `${field} is already taken.` });
        }
        console.error('Signup error:', err);
        return res.status(500).json({ message: 'Signup failed. Please try again.' });
    }
};

// ── POST /api/users/login ─────────────────────────────────────────────────────
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required.' });
        }

        // Explicitly select password (it's excluded by default)
        const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');

        if (!user || !(await user.comparePassword(password))) {
            return res.status(401).json({ message: 'Invalid email or password.' });
        }

        const token = signToken({ id: user._id, role: user.role, username: user.username });

        return res.status(200).json({
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                role: user.role,
                bio: user.bio,
                createdAt: user.createdAt,
            },
        });
    } catch (err) {
        console.error('Login error:', err);
        return res.status(500).json({ message: 'Login failed. Please try again.' });
    }
};

// ── GET /api/users/me ─────────────────────────────────────────────────────────
const getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user) return res.status(404).json({ message: 'User not found.' });
        return res.status(200).json({ user });
    } catch (err) {
        return res.status(500).json({ message: 'Failed to fetch user.' });
    }
};

// ── PATCH /api/users/me ───────────────────────────────────────────────────────
const updateMe = async (req, res) => {
    try {
        const { bio, username } = req.body;
        const updates = {};

        if (bio !== undefined) updates.bio = bio.trim().slice(0, 200);
        if (username) {
            if (!/^[a-zA-Z0-9_]{3,30}$/.test(username)) {
                return res.status(400).json({ message: 'Invalid username format.' });
            }
            updates.username = username.trim();
        }

        const user = await User.findByIdAndUpdate(req.user.id, updates, {
            returnDocument: 'after',
            runValidators: true,
        });

        return res.status(200).json({ user });
    } catch (err) {
        if (err.code === 11000) {
            return res.status(409).json({ message: 'Username is already taken.' });
        }
        return res.status(500).json({ message: 'Update failed.' });
    }
};

module.exports = { signup, login, getMe, updateMe };


