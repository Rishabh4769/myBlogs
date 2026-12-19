const jwt = require('jsonwebtoken');

/**
 * verifyToken — requires a valid JWT (any role).
 * Attaches decoded payload to req.user.
 */
const verifyToken = (req, res, next) => {
    const secret = process.env.JWT_SECRET;
    if (!secret) return res.status(500).json({ message: 'JWT secret not configured.' });

    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

    if (!token) return res.status(401).json({ message: 'Unauthorized: no token provided.' });

    try {
        req.user = jwt.verify(token, secret);
        next();
    } catch (err) {
        const msg = err.name === 'TokenExpiredError'
            ? 'Unauthorized: token has expired.'
            : 'Unauthorized: invalid token.';
        return res.status(401).json({ message: msg });
    }
};

/**
 * verifyAdmin — requires a valid JWT with role === 'admin'.
 */
const verifyAdmin = (req, res, next) => {
    verifyToken(req, res, () => {
        if (req.user?.role !== 'admin') {
            return res.status(403).json({ message: 'Forbidden: admin access required.' });
        }
        next();
    });
};

/**
 * optionalToken — attaches req.user if a valid token is present, but never blocks.
 * Useful for public routes that behave differently for logged-in users.
 */
const optionalToken = (req, res, next) => {
    const secret = process.env.JWT_SECRET;
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

    if (token && secret) {
        try {
            req.user = jwt.verify(token, secret);
        } catch {
            // ignore invalid/expired tokens on optional routes
        }
    }
    next();
};

module.exports = { verifyToken, verifyAdmin, optionalToken };
