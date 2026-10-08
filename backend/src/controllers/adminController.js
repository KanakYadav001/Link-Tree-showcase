const asyncHandler = require("express-async-handler");
const bcrypt = require("bcryptjs");
const { AdminUser } = require("../models");
const { signToken } = require("../middleware/auth");

const isProduction = process.env.NODE_ENV === "production" || process.env.COOKIE_SECURE === "true";
const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: isProduction ? "none" : "lax",
  secure: isProduction,
};

/**
 * Handles AdminUser login.
 * Validates credentials, checks if the account is active,
 * updates the last login time, and issues an admin token cookie.
 */
const adminLogin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error("Email and password are required");
  }

  const admin = await AdminUser.findOne({ email }).select("+passwordHash");

  if (!admin || !(await bcrypt.compare(password, admin.passwordHash))) {
    res.status(401);
    throw new Error("Invalid email or password");
  }

  if (admin.status !== "active") {
    res.status(403);
    throw new Error("Your account has been suspended or deactivated");
  }

  admin.lastLoginAt = new Date();
  await admin.save();

  const token = signToken({ sub: admin._id.toString(), kind: "admin" });

  res.cookie("adminToken", token, COOKIE_OPTIONS).json({
    token,
    admin: {
      id: admin._id,
      fullName: admin.fullName,
      email: admin.email,
      role: admin.role,
    },
  });
});

const adminLogout = asyncHandler(async (req, res) => {
  res.clearCookie("adminToken", COOKIE_OPTIONS);
  res.status(200).json({ message: "Admin logged out successfully" });
});

module.exports = { adminLogin, adminLogout };
