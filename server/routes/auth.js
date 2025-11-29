const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { register, login, getProfile } = require('../controllers/authController');

// Public routes (no auth middleware)
router.post('/register', register);
router.post('/login', login);

// Protected route (requires auth)
router.get('/profile', auth, getProfile);

module.exports = router;