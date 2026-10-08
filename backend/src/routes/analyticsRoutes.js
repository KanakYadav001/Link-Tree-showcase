const express = require("express");
const { requireAuth } = require("../middleware/auth");
const {
  recordEvent,
  getAnalyticsOverview,
  getDailyAnalytics,
} = require("../controllers/analyticsController");

const router = express.Router();

router.post("/events", recordEvent);
router.use(requireAuth);
router.get("/", getAnalyticsOverview);
router.get("/daily", getDailyAnalytics);

module.exports = router;
