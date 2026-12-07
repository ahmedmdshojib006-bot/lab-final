const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Session = require('../models/Session');
const { PHONE_REGEX, EMAIL_REGEX } = require('../models/User');
const { JWT_SECRET } = require('../middleware/auth');

const SESSION_DURATION_MS = 24 * 60 * 60 * 1000; // 1 day

async function register(req, res, next) {
  try {
    const { name, email, phone, password } = req.body;

    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      return res.status(400).json({ message: 'Name is required (at least 2 characters)' });
    }

    if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
      return res.status(400).json({ message: 'A valid email is required' });
    }

    if (!phone || typeof phone !== 'string' || !PHONE_REGEX.test(phone.trim())) {
      return res.status(400).json({ message: 'Phone number must be 11 digits starting with 01' });
    }

    if (!password || typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ message: 'Email is already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Public signup always assigns the 'customer' role regardless of request body.
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      password: hashedPassword,
      role: 'customer'
    });

    return res.status(201).json({
      message: 'Registration successful',
      user: user.toJSON()
    });
  } catch (error) {
    if (error && error.code === 11000) {
      return res.status(409).json({ message: 'Email is already registered' });
    }
    return next(error);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: String(email).trim().toLowerCase() }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(String(password), user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const jti = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);

    await Session.create({
      jti,
      user: user._id,
      expiresAt
    });

    const token = jwt.sign(
      { userId: user._id.toString(), role: user.role, jti },
      JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
    );

    res.cookie('token', token, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: SESSION_DURATION_MS
    });

    return res.json({
      message: 'Login successful',
      token,
      user: user.toJSON()
    });
  } catch (error) {
    return next(error);
  }
}

async function logout(req, res, next) {
  try {
    if (req.sessionJti) {
      await Session.deleteOne({ jti: req.sessionJti });
    }
    res.clearCookie('token', {
      httpOnly: true,
      sameSite: 'lax'
    });
    return res.json({ message: 'Logged out successfully' });
  } catch (error) {
    return next(error);
  }
}

function getMe(req, res) {
  return res.json({ user: req.user });
}

module.exports = {
  register,
  login,
  logout,
  getMe
};
