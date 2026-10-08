const express = require('express');
const { requireAuth } = require('../middleware/auth');
const { notImplemented } = require('../utils/notImplemented');

const router = express.Router();

router.use(requireAuth);
router.get('/', notImplemented('list Notifications for req.user'));
router.patch('/:id/read', notImplemented('mark Notification as read'));

module.exports = router;