const rateLimit = require('express-rate-limit');

/**
 * Rate limiter for public API endpoints.
 * Clients can optionally send X-API-Key header to get a higher limit.
 * Without a key: 60 requests / 15 min
 * With a valid key: 300 requests / 15 min
 */

const publicLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 60,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Too many requests. Please slow down or provide an API key.' },
    skip: (req) => {
        const apiKey = req.headers['x-api-key'];
        return apiKey && apiKey === process.env.API_KEY;
    },
});

const keyedLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'API key rate limit exceeded. Try again later.' },
    skip: (req) => {
        const apiKey = req.headers['x-api-key'];
        return !apiKey || apiKey !== process.env.API_KEY;
    },
    keyGenerator: (req) => req.headers['x-api-key'],
});

module.exports = { publicLimiter, keyedLimiter };
