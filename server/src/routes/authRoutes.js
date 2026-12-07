const express = require('express');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// Placeholder routes on main skeleton — Member 1 implements F1 here.
router.get('/me', authenticate, (req, res) => {
  res.json({ user: req.user });
});

module.exports = router;
