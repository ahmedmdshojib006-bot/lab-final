const express = require('express');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// Placeholder route on main skeleton — Member 1 implements F2 here.
router.get('/profile', authenticate, (req, res) => {
  res.json({ user: req.user });
});

module.exports = router;
