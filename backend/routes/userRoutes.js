const express = require('express');
const router = express.Router();
const { signup, login, getMe, updateMe } = require('../controllers/userController');
const { verifyToken } = require('../middleware/authMiddleware');

// Public
router.post('/signup', signup);
router.post('/login', login);

// Protected
router.get('/me', verifyToken, getMe);
router.patch('/me', verifyToken, updateMe);

module.exports = router;
