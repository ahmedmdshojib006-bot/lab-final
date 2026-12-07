const User = require('../models/User');
const { PHONE_REGEX } = require('../models/User');

function getProfile(req, res) {
  return res.json({ user: req.user });
}

async function updateProfile(req, res, next) {
  try {
    // Allowlist strictly permits only name and phone; email and role are always ignored.
    const { name, phone } = req.body;
    const updates = {};

    if (name !== undefined) {
      if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 100) {
        return res.status(400).json({ message: 'Name must be between 2 and 100 characters' });
      }
      updates.name = name.trim();
    }

    if (phone !== undefined) {
      if (typeof phone !== 'string' || !PHONE_REGEX.test(phone.trim())) {
        return res.status(400).json({ message: 'Phone number must be 11 digits starting with 01' });
      }
      updates.phone = phone.trim();
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    return res.json({
      message: 'Profile updated successfully',
      user: updatedUser
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getProfile,
  updateProfile
};
