const express = require('express');
const Vehicle = require('../models/Vehicle');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();

// Member 2 implements F3 (admin vehicle management) and F4 (browse & filter).
router.get('/', async (_req, res) => {
  const vehicles = await Vehicle.find().sort({ createdAt: -1 });
  res.json({ vehicles });
});

router.post('/', authenticate, requireRole('admin'), (_req, res) => {
  res.status(501).json({ message: 'Vehicle creation to be implemented by Member 2' });
});

router.put('/:id', authenticate, requireRole('admin'), (_req, res) => {
  res.status(501).json({ message: 'Vehicle update to be implemented by Member 2' });
});

router.patch('/:id', authenticate, requireRole('admin'), (_req, res) => {
  res.status(501).json({ message: 'Vehicle update to be implemented by Member 2' });
});

router.patch('/:id/availability', authenticate, requireRole('admin'), (_req, res) => {
  res.status(501).json({ message: 'Vehicle availability toggle to be implemented by Member 2' });
});

router.delete('/:id', authenticate, requireRole('admin'), (_req, res) => {
  res.status(501).json({ message: 'Vehicle deletion to be implemented by Member 2' });
});

module.exports = router;
