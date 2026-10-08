const express = require("express");
const {
  createGuestOrder,
  processPaymentWebhook,
} = require("../controllers/checkoutController");
const rateLimiter = require("../middleware/rateLimiter");

const router = express.Router();

router.post("/", rateLimiter, createGuestOrder);
router.post("/webhook", rateLimiter, processPaymentWebhook);

module.exports = router;
