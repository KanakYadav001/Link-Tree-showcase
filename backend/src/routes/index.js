const express = require('express');

const router = express.Router();

router.get('/health', (req, res) => res.json({ status: 'ok', uptime: process.uptime() }));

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
