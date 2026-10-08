const rateLimit = require("express-rate-limit");

const ratelimit = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutes
  max: 20, // 20 requests per IP per 5 minutes
  standardHeaders: true,
  legacyHeaders: false,

  message: {
    success: false,
    message: "Too many requests. Please try again after 5 minutes.",
  },
});

module.exports = ratelimit;