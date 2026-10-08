const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const { requireAuth, requireAdminAuth, requireRole, requireTier } = require('../src/middleware/auth');

const TEST_SECRET = process.env.JWT_SECRET || 'link_tree_dev_secret_change_in_production_min32chars!';

describe('Auth & Identity Boundary Tests', () => {
  it('rejects User JWT in requireAdminAuth middleware (admin/user isolation)', async () => {
    const userToken = jwt.sign({ sub: '60d5ecb8b392d442c8e00001', kind: 'user' }, TEST_SECRET);
    const req = {
      headers: { authorization: `Bearer ${userToken}` },
      cookies: {},
    };
    let statusCode = null;
    let jsonBody = null;
    let nextCalled = false;

    const res = {
      status(code) {
        statusCode = code;
        return this;
      },
      json(body) {
        jsonBody = body;
        return this;
      },
    };

    await requireAdminAuth(req, res, () => { nextCalled = true; });

    assert.equal(nextCalled, false, 'Should not call next for user token on admin route');
    assert.equal(statusCode, 401);
    assert.deepEqual(jsonBody, { message: 'Not authenticated' });
  });

  it('rejects Admin JWT in requireAuth middleware', async () => {
    const adminToken = jwt.sign({ sub: '60d5ecb8b392d442c8e00002', kind: 'admin' }, TEST_SECRET);
    const req = {
      headers: { authorization: `Bearer ${adminToken}` },
      cookies: {},
    };
    let statusCode = null;
    let jsonBody = null;
    let nextCalled = false;

    const res = {
      status(code) {
        statusCode = code;
        return this;
      },
      json(body) {
        jsonBody = body;
        return this;
      },
    };

    await requireAuth(req, res, () => { nextCalled = true; });

    assert.equal(nextCalled, false, 'Should not call next for admin token on creator route');
    assert.equal(statusCode, 401);
    assert.deepEqual(jsonBody, { message: 'Not authenticated' });
  });

  it('rejects requests with missing or invalid tokens', async () => {
    const req = { headers: {}, cookies: {} };
    let statusCode = null;

    const res = {
      status(code) {
        statusCode = code;
        return this;
      },
      json() {
        return this;
      },
    };

    await requireAuth(req, res, () => {});
    assert.equal(statusCode, 401);
  });

  it('requireRole correctly permits authorized roles and forbids unauthorized roles', () => {
    const middleware = requireRole('super_admin', 'moderator');

    // Case 1: Unauthorized role
    let forbiddenCode = null;
    const resForbidden = {
      status(code) {
        forbiddenCode = code;
        return this;
      },
      json() { return this; },
    };
    middleware({ admin: { role: 'support' } }, resForbidden, () => {});
    assert.equal(forbiddenCode, 403);

    // Case 2: Authorized role
    let nextPassed = false;
    middleware({ admin: { role: 'super_admin' } }, {}, () => { nextPassed = true; });
    assert.equal(nextPassed, true);
  });

  it('requireTier correctly permits required tier and blocks lower tier', () => {
    const middleware = requireTier('premium', 'business');

    // Case 1: Free tier user trying to access premium feature
    let upgradeCode = null;
    const resUpgrade = {
      status(code) {
        upgradeCode = code;
        return this;
      },
      json() { return this; },
    };
    middleware({ user: { subscription: { tier: 'free' } } }, resUpgrade, () => {});
    assert.equal(upgradeCode, 403);

    // Case 2: Premium tier user
    let nextPassed = false;
    middleware({ user: { subscription: { tier: 'premium' } } }, {}, () => { nextPassed = true; });
    assert.equal(nextPassed, true);
  });
});
