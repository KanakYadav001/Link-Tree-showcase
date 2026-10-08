const express = require("express");
const { requireAuth } = require("../middleware/auth");
const {
  getSubscription,
  upgradeSubscription,
  cancelSubscription,
} = require("../controllers/subscriptionController");

const router = express.Router();

router.use(requireAuth);
router.get("/", getSubscription);
router.post("/upgrade", upgradeSubscription);
router.post("/cancel", cancelSubscription);

module.exports = router;
