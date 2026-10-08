const crypto = require("crypto");
const asyncHandler = require("express-async-handler");
const mongoose = require("mongoose");
const { TeamMember, User } = require("../models");

const ROLES = ["editor", "viewer"];
const tokenHash = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

const listTeamMembers = asyncHandler(async (req, res) => {
  const members = await TeamMember.find({ businessOwner: req.user._id })
    .populate("invitedUser", "fullName username email")
    .sort({ createdAt: -1 })
    .lean();
  res.json({ members });
});

const inviteTeamMember = asyncHandler(async (req, res) => {
  const email = String(req.body?.email || "")
    .trim()
    .toLowerCase();
  const role = req.body?.role || "editor";
  if (!/^\S+@\S+\.\S+$/.test(email) || !ROLES.includes(role)) {
    res.status(400);
    throw new Error("A valid email and role are required");
  }
  if (email === req.user.email) {
    res.status(400);
    throw new Error("You cannot invite yourself");
  }
  const existing = await TeamMember.findOne({
    businessOwner: req.user._id,
    inviteEmail: email,
  });
  if (existing && existing.status !== "removed") {
    res.status(409);
    throw new Error("This email already has an invitation or membership");
  }
  const rawToken = crypto.randomBytes(32).toString("hex");
  const member =
    existing ||
    new TeamMember({ businessOwner: req.user._id, inviteEmail: email });
  member.role = role;
  member.status = "pending";
  member.invitedAt = new Date();
  member.inviteExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  member.inviteTokenHash = tokenHash(rawToken);
  member.invitedUser =
    (await User.findOne({ email }).select("_id").lean())?._id || null;
  await member.save();
  res
    .status(201)
    .json({
      message: "Team invitation created successfully",
      member: { ...member.toObject(), inviteToken: rawToken },
    });
});

const acceptTeamInvitation = asyncHandler(async (req, res) => {
  const token = String(req.body?.token || "");
  if (!token) {
    res.status(400);
    throw new Error("Invitation token is required");
  }
  const member = await TeamMember.findOne({
    inviteTokenHash: tokenHash(token),
    status: "pending",
    inviteExpiresAt: { $gt: new Date() },
  }).select("+inviteTokenHash");
  if (!member) {
    res.status(400);
    throw new Error("Invitation is invalid or expired");
  }
  if (member.inviteEmail !== String(req.user.email).toLowerCase()) {
    res.status(403);
    throw new Error("Invitation email does not match the signed-in user");
  }
  member.invitedUser = req.user._id;
  member.status = "active";
  member.acceptedAt = new Date();
  member.inviteTokenHash = null;
  await member.save();
  res.json({ message: "Team invitation accepted successfully", member });
});

const updateTeamMember = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    res.status(400);
    throw new Error("Invalid team member ID");
  }
  if (!ROLES.includes(req.body?.role)) {
    res.status(400);
    throw new Error("Invalid team member role");
  }
  const member = await TeamMember.findOneAndUpdate(
    {
      _id: req.params.id,
      businessOwner: req.user._id,
      status: { $ne: "removed" },
    },
    { $set: { role: req.body.role } },
    { new: true, runValidators: true },
  );
  if (!member) {
    res.status(404);
    throw new Error("Team member not found");
  }
  res.json({ message: "Team member updated successfully", member });
});

const removeTeamMember = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    res.status(400);
    throw new Error("Invalid team member ID");
  }
  const member = await TeamMember.findOneAndUpdate(
    { _id: req.params.id, businessOwner: req.user._id },
    { $set: { status: "removed", inviteTokenHash: null } },
    { new: true },
  );
  if (!member) {
    res.status(404);
    throw new Error("Team member not found");
  }
  res.json({ message: "Team member removed successfully", member });
});

module.exports = {
  listTeamMembers,
  inviteTeamMember,
  acceptTeamInvitation,
  updateTeamMember,
  removeTeamMember,
};
