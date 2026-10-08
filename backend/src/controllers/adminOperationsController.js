const asyncHandler = require("express-async-handler");
const mongoose = require("mongoose");
const {
  User,
  Profile,
  Subscription,
  SupportTicket,
  AuditLog,
  Transaction,
  AnalyticsDailyStat,
  Theme,
} = require("../models");

function pagination(query = {}) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(
    100,
    Math.max(1, Number.parseInt(query.limit, 10) || 25),
  );
  return { page, limit, skip: (page - 1) * limit };
}

const listUsers = asyncHandler(async (req, res) => {
  const { search, status, tier, country } = req.query;
  const filter = {};
  if (search) {
    const regex = new RegExp(
      String(search).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i",
    );
    filter.$or = [{ fullName: regex }, { email: regex }, { username: regex }];
  }
  if (["active", "suspended", "deleted"].includes(status))
    filter.status = status;
  if (["free", "premium", "business", "enterprise"].includes(tier))
    filter["subscription.tier"] = tier;
  if (country) filter.country = String(country).toUpperCase();
  const { page, limit, skip } = pagination(req.query);
  const [users, total] = await Promise.all([
    User.find(filter)
      .select("-passwordHash -otp")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    User.countDocuments(filter),
  ]);
  res.json({
    users,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
});

const setUserStatus = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    res.status(400);
    throw new Error("Invalid user ID");
  }
  const status =
    req.body?.status ||
    (req.body?.suspended === false ? "active" : "suspended");
  if (!["active", "suspended"].includes(status)) {
    res.status(400);
    throw new Error("status must be active or suspended");
  }
  const session = await mongoose.startSession();
  let user;
  try {
    await session.withTransaction(async () => {
      user = await User.findByIdAndUpdate(
        req.params.id,
        { $set: { status } },
        { new: true, session },
      ).select("-passwordHash -otp");
      if (!user) {
        const error = new Error("User not found");
        error.statusCode = 404;
        throw error;
      }
      await AuditLog.create(
        [
          {
            actorType: "AdminUser",
            actor: req.admin._id,
            action: status === "suspended" ? "user.suspend" : "user.reactivate",
            targetModel: "User",
            targetId: user._id,
            metadata: { status },
            ipAddress: req.ip,
          },
        ],
        { session },
      );
    });
  } finally {
    await session.endSession();
  }
  res.json({
    message: `User ${status === "suspended" ? "suspended" : "reactivated"} successfully`,
    user,
  });
});

const listSupportTickets = asyncHandler(async (req, res) => {
  const filter = {};
  if (["open", "in_progress", "resolved", "closed"].includes(req.query.status))
    filter.status = req.query.status;
  if (["low", "normal", "high", "urgent"].includes(req.query.priority))
    filter.priority = req.query.priority;
  if (req.query.assignedTo === "unassigned") filter.assignedTo = null;
  else if (
    req.query.assignedTo &&
    mongoose.Types.ObjectId.isValid(req.query.assignedTo)
  )
    filter.assignedTo = req.query.assignedTo;
  if (req.query.search)
    filter.$or = [
      { subject: new RegExp(req.query.search, "i") },
      { category: new RegExp(req.query.search, "i") },
    ];
  const { page, limit, skip } = pagination(req.query);
  const [tickets, total] = await Promise.all([
    SupportTicket.find(filter)
      .populate("raisedBy", "fullName username email")
      .populate("assignedTo", "fullName email role")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    SupportTicket.countDocuments(filter),
  ]);
  res.json({
    tickets,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
});

const updateSupportTicket = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    res.status(400);
    throw new Error("Invalid support ticket ID");
  }
  const update = {};
  if (
    req.body.status &&
    ["open", "in_progress", "resolved", "closed"].includes(req.body.status)
  )
    update.status = req.body.status;
  if (
    req.body.assignedTo === null ||
    mongoose.Types.ObjectId.isValid(req.body.assignedTo)
  )
    update.assignedTo = req.body.assignedTo || null;
  const ticket = await SupportTicket.findByIdAndUpdate(
    req.params.id,
    { $set: update },
    { new: true, runValidators: true },
  )
    .populate("raisedBy", "fullName email")
    .populate("assignedTo", "fullName email role");
  if (!ticket) {
    res.status(404);
    throw new Error("Support ticket not found");
  }
  await AuditLog.create({
    actorType: "AdminUser",
    actor: req.admin._id,
    action: "support_ticket.update",
    targetModel: "SupportTicket",
    targetId: ticket._id,
    metadata: update,
    ipAddress: req.ip,
  });
  res.json({ message: "Support ticket updated successfully", ticket });
});

const addSupportMessage = asyncHandler(async (req, res) => {
  const body = String(req.body?.body || "").trim();
  if (!body || body.length > 5000) {
    res.status(400);
    throw new Error(
      "Message body is required and must be 5000 characters or fewer",
    );
  }
  const ticket = await SupportTicket.findById(req.params.id);
  if (!ticket) {
    res.status(404);
    throw new Error("Support ticket not found");
  }
  ticket.messages.push({
    authorType: "AdminUser",
    author: req.admin._id,
    body,
  });
  if (ticket.status === "open") ticket.status = "in_progress";
  await ticket.save();
  await AuditLog.create({
    actorType: "AdminUser",
    actor: req.admin._id,
    action: "support_ticket.message",
    targetModel: "SupportTicket",
    targetId: ticket._id,
    metadata: { internal: false },
    ipAddress: req.ip,
  });
  res
    .status(201)
    .json({ message: "Support response added successfully", ticket });
});

const listAuditLogs = asyncHandler(async (req, res) => {
  const filter = {};
  if (["User", "AdminUser"].includes(req.query.actorType))
    filter.actorType = req.query.actorType;
  if (req.query.action)
    filter.action = new RegExp(String(req.query.action), "i");
  if (req.query.targetModel) filter.targetModel = req.query.targetModel;
  if (req.query.from || req.query.to)
    filter.createdAt = {
      ...(req.query.from ? { $gte: new Date(req.query.from) } : {}),
      ...(req.query.to ? { $lte: new Date(req.query.to) } : {}),
    };
  const { page, limit, skip } = pagination(req.query);
  const [logs, total] = await Promise.all([
    AuditLog.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    AuditLog.countDocuments(filter),
  ]);
  res.json({
    logs,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
});

const getPlatformSummary = asyncHandler(async (req, res) => {
  const [users, activeProfiles, revenue, conversions, themes] =
    await Promise.all([
      User.countDocuments({ status: "active" }),
      Profile.countDocuments({ status: "published" }),
      Transaction.aggregate([
        { $match: { status: "succeeded" } },
        {
          $group: { _id: null, total: { $sum: "$amount" }, count: { $sum: 1 } },
        },
      ]),
      AnalyticsDailyStat.aggregate([
        {
          $group: {
            _id: null,
            purchases: { $sum: "$totalPurchases" },
            visits: { $sum: "$totalVisits" },
          },
        },
      ]),
      Theme.aggregate([
        { $match: { status: "published" } },
        { $group: { _id: "$tier", count: { $sum: 1 } } },
      ]),
    ]);
  res.json({
    users,
    activeProfiles,
    revenue: revenue[0] || { total: 0, count: 0 },
    conversions: conversions[0] || { purchases: 0, visits: 0 },
    themes,
  });
});

module.exports = {
  listUsers,
  setUserStatus,
  listSupportTickets,
  updateSupportTicket,
  addSupportMessage,
  listAuditLogs,
  getPlatformSummary,
};
