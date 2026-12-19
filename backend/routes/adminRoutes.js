const express = require('express');
const router = express.Router();
const { loginAdmin } = require('../controllers/adminController');

// POST /api/nx7-panel/auth
router.post('/auth', loginAdmin);

module.exports = router;
