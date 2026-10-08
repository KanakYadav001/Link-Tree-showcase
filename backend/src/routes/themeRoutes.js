const express = require('express');
const { requireAuth } = require('../middleware/auth');
const {
  getPublishedThemes,
  getDesignerThemes,
  createThemeDraft,
  updateThemeDraft,
  submitThemeForReview,
} = require('../controllers/themeController');

const router = express.Router();

// Public: browse the published theme library (no auth) — used by the Profile theme picker.
router.get('/', getPublishedThemes);

// ========== Designer Panel: manage own drafts ==========
router.use('/mine', requireAuth);
router.get('/mine', getDesignerThemes);
router.post('/mine', createThemeDraft);
router.patch('/mine/:id', updateThemeDraft);
router.post('/mine/:id/submit', submitThemeForReview);

module.exports = router;
