const express = require('express');
const { requireAuth } = require('../middleware/auth');
const {getContentBlock, createContentBlock, updateContentBlock, bulkUpdateContentBlock, deleteContentBlock} = require('../controllers/ContentBlockController');
 
const router = express.Router();

router.use(requireAuth);
router.get('/', getContentBlock);
router.post('/', createContentBlock);
router.patch('/reorder', bulkUpdateContentBlock);
router.patch('/:id', updateContentBlock);
router.delete('/:id', deleteContentBlock);

module.exports = router;