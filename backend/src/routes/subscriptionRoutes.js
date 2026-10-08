const express = require('express');
const { requireAuth } = require('../middleware/auth');
const { notImplemented } = require('../utils/notImplemented');

const router = express.Router();

router.use(requireAuth);
router.get('/', notImplemented('get Subscription for req.user'));
router.post('/upgrade', notImplemented('create subscription upgrade checkout'));
router.post('/cancel', notImplemented('cancel Subscription for req.user'));

module.exports = router;