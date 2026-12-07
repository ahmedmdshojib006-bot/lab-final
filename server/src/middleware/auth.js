const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Session = require('../models/Session');

const JWT_SECRET = process.env.JWT_SECRET || 'team5_vehicle_rental_super_secret_key_change_in_prod';

function extractToken(req) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  if (req.cookies && req.cookies.token) {
    return req.cookies.token;
  }
  return null;
}

/**
 * Real authentication middleware (replaces shared skeleton stub in one place).
 * Verifies JWT signature and checks active Session in MongoDB so logout ends the session.
 */
async function authenticate(req, res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const activeSession = await Session.findOne({
      jti: decoded.jti,
      user: decoded.userId,
      expiresAt: { $gt: new Date() }
    });

    if (!activeSession) {
      return res.status(401).json({ message: 'Session expired or logged out' });
    }

    const user = await User.findById(decoded.userId);
    if (!user) {
      return res.status(401).json({ message: 'User no longer exists' });
    }

    req.user = user;
    req.sessionJti = decoded.jti;
    return next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden: Admin access required' });
    }
    return next();
  };
}

module.exports = {
  authenticate,
  requireRole,
  JWT_SECRET
};
