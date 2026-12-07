const express = require('express');
const { authenticate } = require('../middleware/auth');
const { register, login, logout, getMe } = require('../controllers/authController');

const router = express.Router();

router.post('/register', register);
router.post('/signup', register);
router.post('/login', login);
router.post('/logout', authenticate, logout);
router.get('/me', authenticate, getMe);

module.exports = router;
