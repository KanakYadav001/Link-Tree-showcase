const asyncHandler = require("express-async-handler");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const { User, Profile, Theme, Plan, Subscription } = require("../models");
const { signToken } = require("../middleware/auth");
const { sendEmailTo} = require("../config/listener");
const passport = require("../service/google.service");
const isProduction = process.env.NODE_ENV === "production" || process.env.COOKIE_SECURE === "true";
const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: isProduction ? "none" : "lax",
  secure: isProduction,
};

/**
 * Creates the User, its Subscription (free plan — see A.2: every user gets one,
 * even free, so gating logic never special-cases "no subscription"), and its 1:1
 * Profile together in one transaction. All three succeed or none do — a User
 * without a Profile (or without a Subscription) is exactly the kind of
 * partial-write bug this schema is designed to prevent.
 */
const signup = asyncHandler(async (req, res) => {
  const { fullName, username, email, password } = req.body;
  if (!fullName || !username || !email || !password) {
    res.status(400);
    throw new Error("fullName, username, email, and password are required");
  }

  const [defaultTheme, freePlan] = await Promise.all([
    Theme.findOne({ slug: "minimal-default" }),
    Plan.findOne({ code: "free" }),
  ]);
  if (!defaultTheme || !freePlan) {
    res.status(500);
    throw new Error(
      "Default theme/plan not seeded — run `npm run seed` in backend/",
    );
  }
  const session = await mongoose.startSession();
  try {
    let user;
    await session.withTransaction(async () => {
      const passwordHash = await bcrypt.hash(password, 10);
      [user] = await User.create(
        [{ fullName, username, email, passwordHash, authProviders: ["email"] }],
        { session },
      );

      const [subscription] = await Subscription.create(
        [
          {
            user: user._id,
            plan: freePlan._id,
            status: "active",
            cycle: "free",
          },
        ],
        { session },
      );

      const [profile] = await Profile.create(
        [
          {
            owner: user._id,
            slug: username,
            displayName: fullName,
            appliedTheme: defaultTheme._id,
          },
        ],
        { session },
      );

      user.profile = profile._id;
      user.subscription.activePlan = freePlan._id;
      user.subscription.activeSubscription = subscription._id;
      await user.save({ session });
    });

    const token = signToken({ sub: user._id.toString(), kind: "user" });
    res
      .cookie("token", token, COOKIE_OPTIONS)
      .status(201)
      .json({
        token,
        user: {
          id: user._id,
          fullName: user.fullName,
          username: user.username,
          email: user.email,
        },
      });
  } finally {
    session.endSession();
  }
});

async function generateUniqueUsername(base) {
  let clean = (base || "user").toLowerCase().replace(/[^a-z0-9_.]/g, "").slice(0, 20);
  if (clean.length < 3) clean = `user_${clean}`;
  let username = clean;
  let counter = 1;
  while (await User.exists({ username })) {
    username = `${clean}_${Math.floor(1000 + Math.random() * 9000)}`;
    counter++;
    if (counter > 10) {
      username = `user_${Date.now()}`;
      break;
    }
  }
  return username;
}

async function processGoogleAuth({ googleId, email, fullName }) {
  if (!googleId || !email) {
    throw new Error("googleId and email are required for Google authentication");
  }

  const normalizedEmail = email.toLowerCase();
  let user = await User.findOne({
    $or: [{ googleId }, { email: normalizedEmail }],
  });

  if (user) {
    if (user.status !== "active") {
      throw new Error("Account is suspended or inactive");
    }

    let modified = false;
    if (!user.googleId) {
      user.googleId = googleId;
      modified = true;
    }
    if (!user.authProviders.includes("google")) {
      user.authProviders.push("google");
      modified = true;
    }
    user.security.lastLoginAt = new Date();
    await user.save();
    return user;
  }

  const [defaultTheme, freePlan] = await Promise.all([
    Theme.findOne({ slug: "minimal-default" }),
    Plan.findOne({ code: "free" }),
  ]);
  if (!defaultTheme || !freePlan) {
    throw new Error(
      "Default theme/plan not seeded — run `npm run seed` in backend/"
    );
  }

  const username = await generateUniqueUsername(normalizedEmail.split("@")[0]);
  const displayName = fullName || normalizedEmail.split("@")[0];

  const session = await mongoose.startSession();
  try {
    let newUser;
    await session.withTransaction(async () => {
      [newUser] = await User.create(
        [
          {
            fullName: displayName,
            username,
            email: normalizedEmail,
            googleId,
            authProviders: ["google"],
            emailVerifiedAt: new Date(),
          },
        ],
        { session }
      );

      const [subscription] = await Subscription.create(
        [
          {
            user: newUser._id,
            plan: freePlan._id,
            status: "active",
            cycle: "free",
          },
        ],
        { session }
      );

      const [profile] = await Profile.create(
        [
          {
            owner: newUser._id,
            slug: username,
            displayName,
            appliedTheme: defaultTheme._id,
          },
        ],
        { session }
      );

      newUser.profile = profile._id;
      newUser.subscription.activePlan = freePlan._id;
      newUser.subscription.activeSubscription = subscription._id;
      await newUser.save({ session });
    });

    return newUser;
  } finally {
    session.endSession();
  }
}

const googleOAuthCallback = asyncHandler(async (req, res) => {
  if (!req.user) {
    res.status(401);
    throw new Error("Google authentication failed");
  }

  const googleId = req.user.id;
  const email = req.user.emails && req.user.emails[0] ? req.user.emails[0].value : null;
  const fullName = req.user.displayName || (req.user.name ? `${req.user.name.givenName || ''} ${req.user.name.familyName || ''}`.trim() : '');

  if (!email) {
    res.status(400);
    throw new Error("No email returned from Google account");
  }

  const user = await processGoogleAuth({ googleId, email, fullName });
  const token = signToken({ sub: user._id.toString(), kind: "user" });

  let clientOrigin = process.env.CLIENT_ORIGIN || 'https://link-tree-showcase.vercel.app';
  if (!clientOrigin || clientOrigin.includes('localhost')) {
    clientOrigin = 'https://link-tree-showcase.vercel.app';
  }
  res
    .cookie("token", token, COOKIE_OPTIONS)
    .redirect(`${clientOrigin}/dashboard?token=${encodeURIComponent(token)}`);
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select("+passwordHash");
  if (
    !user ||
    !user.passwordHash ||
    !(await bcrypt.compare(password, user.passwordHash))
  ) {
    res.status(401);
    throw new Error("Invalid email or password");
  }

  user.security.lastLoginAt = new Date();
  await user.save();

  const token = signToken({ sub: user._id.toString(), kind: "user" });
  res.cookie("token", token, COOKIE_OPTIONS).json({
    token,
    user: {
      id: user._id,
      fullName: user.fullName,
      username: user.username,
      email: user.email,
    },
  });
});

const logout = asyncHandler(async (req, res) => {
  res.clearCookie("token", COOKIE_OPTIONS);

  res.status(200).json({ message: "Logged out successfully" });
});

const OtpSend = asyncHandler(async (req, res) => {

  const { email } = req.body;

  const user = await User.findOne({ email });

  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  const otp = Math.floor(100000 + Math.random() * 900000).toString(); // Generate a 6-digit OTP
  
  user.otp = otp;
  await user.save();
   
   await  sendEmailTo(email, otp);

   res.status(200).json({ message: "OTP sent successfully" });




});

const OtpVerify = asyncHandler(async (req, res) => {
 
  try {
  const { email, otp } = req.body;

  const user = await User.findOne({ email });


  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  if (user.otp !== otp) {
    res.status(400);
    throw new Error("Invalid OTP");
  }


  user.otp = ""; 
  await user.save();


  res.status(200).json({ message: "OTP verified successfully" });

}catch (error) {
  console.error(error);
  res.status(500).json({ message: "Error verifying OTP", error: error.message });
}

});

const PasswordForgot = asyncHandler(async (req, res) => {
    try{

      const { email } = req.body;

      const user = await User.findOne({ email });
      if (!user) {
        res.status(404);
        throw new Error("User not found");
      }

      const otp = Math.floor(100000 + Math.random() * 900000).toString(); // Generate a 6-digit OTP
      user.otp = otp;
      await user.save();

      await sendEmailTo(email, otp);

      res.status(200).json({ message: "Password reset OTP sent successfully" });

    }catch(error){
        console.error(error);
        res.status(500).json({ message: "Error in password forgot", error: error.message });
    }
});

const PasswordReset = asyncHandler(async (req, res) => {
  try{

    const { email, otp, newPassword } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }


    if (user.otp !== otp) {
      res.status(400);
      throw new Error("Invalid OTP");
    }


    const passwordHash = await bcrypt.hash(newPassword, 10);
    user.passwordHash = passwordHash;
    user.otp = ""; 
    await user.save();


    res.status(200).json({ message: "Password reset successfully" });

  }catch(error){
    console.error(error);
    res.status(500).json({ message: "Error in password reset", error: error.message });
  }
});

const googleOAuth = asyncHandler(async (req, res , next) => {
 try {

  if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
    return res.status(501).json({ message: "Google OAuth credentials not configured in environment" });
  }
  passport.authenticate("google", { scope: ["profile", "email"] })(req, res, next);

}catch (error) {
  console.error(error);
  res.status(500).json({ message: "Error in Google OAuth", error: error.message });
}
})
const googleCallback = asyncHandler(async (req, res , next) => {
  try {
if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
      return res.status(501).json({ message: "Google OAuth credentials not configured in environment" });
    }
    passport.authenticate("google", { session: false })(req, res, next);

  }catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error in Google OAuth callback", error: error.message });
  }

})

module.exports = { signup, login, logout, OtpSend, OtpVerify, PasswordForgot, PasswordReset, googleOAuthCallback , googleOAuth, googleCallback };
