const express = require('express');
const { requireAuth, requireTier } = require('../middleware/auth');
const { notImplemented } = require('../utils/notImplemented');

const router = express.Router();

router.use(requireAuth, requireTier('premium', 'business', 'enterprise'));
router.get('/', notImplemented('list Campaigns for req.user'));
router.post('/', notImplemented('create Campaign'));
router.patch('/:id', notImplemented('update Campaign'));
router.delete('/:id', notImplemented('delete Campaign'));

module.exports = router;