const express = require('express');
const { requireAuth, requireTier } = require('../middleware/auth');
const { notImplemented } = require('../utils/notImplemented');

const router = express.Router();

router.use(requireAuth, requireTier('business', 'enterprise'));
router.get('/', notImplemented('list TeamMembers for req.user'));
router.post('/invite', notImplemented('invite TeamMember'));
router.post('/accept', notImplemented('accept TeamMember invitation'));
router.patch('/:id', notImplemented('update TeamMember'));
router.delete('/:id', notImplemented('remove TeamMember'));

module.exports = router;