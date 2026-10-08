const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config/env');
const { User, AdminUser } = require('../models');

function signToken(payload) {
  return jwt.sign(payload, jwtSecret, { expiresIn: require('../config/env').jwtExpiresIn });
}

/**
 * Verifies a User JWT (public panel: creators/businesses). Deliberately separate
 * from requireAdminAuth below — a User token can never authenticate an AdminUser
 * route, and vice versa, because they're different collections with different
 * token `kind` claims. This is the account-isolation boundary the spec requires.
 */
async function requireAuth(req, res, next) {
  try {
    const token = req.cookies?.token || req.headers.authorization?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ message: 'Not authenticated' });

    const decoded = jwt.verify(token, jwtSecret);
    if (decoded.kind !== 'user') return res.status(401).json({ message: 'Not authenticated' });

    const user = await User.findById(decoded.sub);
    if (!user || user.status !== 'active') return res.status(401).json({ message: 'Not authenticated' });

    req.user = user;
    next();
  } catch {
    res.status(401).json({ message: 'Not authenticated' });
  }
}

/** Verifies an AdminUser JWT (Super Admin Panel only). */
async function requireAdminAuth(req, res, next) {
  try {
    const token = req.cookies?.adminToken || req.headers.authorization?.replace('Bearer ', '') || req.headers['x-admin-token'];
    if (!token) return res.status(401).json({ message: 'Not authenticated' });

    const decoded = jwt.verify(token, jwtSecret);
    if (decoded.kind !== 'admin') return res.status(401).json({ message: 'Not authenticated' });

    const admin = await AdminUser.findById(decoded.sub);
    if (!admin || admin.status !== 'active') return res.status(401).json({ message: 'Not authenticated' });

    req.admin = admin;
    next();
  } catch {
    res.status(401).json({ message: 'Not authenticated' });
  }
}

/** Use after requireAdminAuth to restrict a route to specific AdminUser roles. */
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.admin || !roles.includes(req.admin.role)) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    next();
  };
}

/** Use after requireAuth to gate a route by subscription tier (reads the denormalized cache — see User model). */
function requireTier(...tiers) {
  return (req, res, next) => {
    if (!req.user || !tiers.includes(req.user.subscription.tier)) {
      return res.status(403).json({ message: 'Upgrade required' });
    }
    next();
  };
}

module.exports = { signToken, requireAuth, requireAdminAuth, requireRole, requireTier };
