require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { publicLimiter, keyedLimiter } = require('./middleware/apiKeyAuth');

const app = express();
const PORT = process.env.PORT || 3000;

// ── CORS ──────────────────────────────────────────────────────────────────────
app.use(cors({
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:3001',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-API-Key'],
}));

// ── Body parsing ──────────────────────────────────────────────────────────────
app.use(express.json({ limit: '1mb' }));

// ── Rate limiting ─────────────────────────────────────────────────────────────
app.use('/api', publicLimiter);
app.use('/api', keyedLimiter);

// ── Database ──────────────────────────────────────────────────────────────────
require('./config/database');

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/nx7-panel', require('./routes/adminRoutes'));   // secret admin path
app.use('/api/users',     require('./routes/userRoutes'));
app.use('/api/blogs',     require('./routes/blogsRoutes'));

// ── Health ────────────────────────────────────────────────────────────────────
app.get('/health', (req, res) => res.json({ status: 'ok', ts: Date.now() }));

// ── 404 ───────────────────────────────────────────────────────────────────────
app.use((req, res) => res.status(404).json({ message: 'Route not found.' }));

// ── Start ─────────────────────────────────────────────────────────────────────
app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));

module.exports = app;
