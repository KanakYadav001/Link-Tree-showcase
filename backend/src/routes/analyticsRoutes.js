const express = require('express');
const { requireAuth } = require('../middleware/auth');
const { notImplemented } = require('../utils/notImplemented');

const router = express.Router();



router.use(requireAuth);


router.post('/events', notImplemented('ingest AnalyticsEvent'));
router.get('/', notImplemented('get AnalyticsDailyStats for req.user'));
router.get('/daily', notImplemented('list daily AnalyticsDailyStats for req.user'));

module.exports = router;