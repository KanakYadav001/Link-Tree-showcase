const express = require('express');
const { requireAuth, requireTier } = require('../middleware/auth');
const { notImplemented } = require('../utils/notImplemented');

const router = express.Router();

router.use(requireAuth, requireTier('premium', 'business', 'enterprise'));
router.get('/', notImplemented('get CustomDomain for req.user'));
router.post('/', notImplemented('connect CustomDomain'));
router.post('/:id/verify', notImplemented('verify CustomDomain DNS'));
router.delete('/:id', notImplemented('remove CustomDomain'));

module.exports = router;