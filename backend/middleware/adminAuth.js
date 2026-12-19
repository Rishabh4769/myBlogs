const jwt = require('jsonwebtoken');

/**
 * Middleware: verifies the JWT sent in the Authorization header.
 * Expects: Authorization: Bearer <token>
 */
const verifyAdmin = (req, res, next) => {
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
        return res.status(500).json({ message: 'JWT secret is not configured on the server.' });
    }

    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

    if (!token) {
        return res.status(401).json({ message: 'Unauthorized: no token provided.' });
    }

    try {
        const decoded = jwt.verify(token, jwtSecret);
        req.admin = decoded;
        next();
    } catch (err) {
        if (err.name === 'TokenExpiredError') {
            return res.status(401).json({ message: 'Unauthorized: token has expired.' });
        }
        return res.status(401).json({ message: 'Unauthorized: invalid token.' });
    }
};

module.exports = verifyAdmin;
