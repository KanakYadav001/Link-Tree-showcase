const express = require('express');

const mongoose = require('mongoose');

const router = express.Router();

router.get('/health', (req, res) => {
  const dbState = mongoose.connection.readyState;
  const dbStateMap = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  const isHealthy = dbState === 1;

  res.status(isHealthy ? 200 : 503).json({
    status: isHealthy ? 'ok' : 'degraded',
    database: {
      status: dbStateMap[dbState] || 'unknown',
      readyState: dbState,
      name: mongoose.connection.name || null,
    },
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', require('./authRoutes'));
router.use('/public', require('./publicRoutes'));
router.use('/profile', require('./profileRoutes'));
router.use('/links', require('./linkRoutes'));
router.use('/social-links', require('./socialLinkRoutes'));
router.use('/content-blocks', require('./contentBlockRoutes'));
router.use('/products', require('./productRoutes'));
router.use('/orders', require('./orderRoutes'));
router.use('/checkout', require('./checkoutRoutes'));
router.use('/leads', require('./leadRoutes'));
router.use('/campaigns', require('./campaignRoutes'));
router.use('/analytics', require('./analyticsRoutes'));
router.use('/subscriptions', require('./subscriptionRoutes'));
router.use('/team-members', require('./teamMemberRoutes'));
router.use('/domains', require('./domainRoutes'));
router.use('/notifications', require('./notificationRoutes'));
router.use('/themes', require('./themeRoutes'));
router.use('/admin', require('./adminRoutes'));

module.exports = router;
