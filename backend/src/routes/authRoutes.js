const express = require("express");
const  ratelimit  = require("../middleware/rateLimiter");
const {
  signup,
  login,
  logout,
  OtpSend,
  OtpVerify,
  PasswordForgot,
  PasswordReset,
  googleOAuth, 
  googleCallback,
  googleOAuthCallback
} = require("../controllers/authController");


const router = express.Router();

// router.use(ratelimit);


router.post("/signup", signup);
router.post("/login", login);
router.post("/logout", logout);
router.post("/otp/send", OtpSend);
router.post("/otp/verify", OtpVerify);
router.post("/password/forgot", PasswordForgot);
router.post("/password/reset", PasswordReset);
router.get("/google",googleOAuth );
router.get("/google/callback",googleCallback ,googleOAuthCallback  );

module.exports = router;
