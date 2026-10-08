const express = require('express');
const { requireAuth } = require('../middleware/auth');
const { notImplemented } = require('../utils/notImplemented');

const router = express.Router();

router.use(requireAuth);
router.get('/', notImplemented('list Leads for req.user'));
router.patch('/:id/status', notImplemented('update Lead.status'));
router.post('/:id/notes', notImplemented('push a note onto Lead.notes'));

module.exports = router;
