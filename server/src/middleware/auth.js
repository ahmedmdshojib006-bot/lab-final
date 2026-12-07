const User = require('../models/User');
const { SEED_IDS } = require('../seed/seedData');

// Hard-coded fallback current_user for shared skeleton stub before Member 1 real auth is merged.
const STUB_DEFAULT_USER_ID = SEED_IDS.CUSTOMER_1;

/**
 * Stub authentication middleware.
 * Reads `x-user-id` header or falls back to hard-coded current_user ID.
 * Replaced in one place when Member 1 merges real JWT/Session authentication.
 */
async function authenticate(req, res, next) {
  try {
    const userId = req.headers['x-user-id'] || STUB_DEFAULT_USER_ID;
    const user = await User.findById(userId);
    if (!user) {
      return res.status(401).json({ message: 'Stub user not found. Run npm run seed first.' });
    }
    req.user = user;
    return next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid stub user ID' });
  }
}

function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden: insufficient role permissions' });
    }
    return next();
  };
}

module.exports = {
  authenticate,
  requireRole,
  STUB_DEFAULT_USER_ID
};
