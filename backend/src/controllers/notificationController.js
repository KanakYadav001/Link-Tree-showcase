const asyncHandler = require("express-async-handler");
const mongoose = require("mongoose");
const { Notification } = require("../models");

function matchesAudience(notification, user) {
  if (
    notification.recipient &&
    String(notification.recipient) !== String(user._id)
  )
    return false;
  const audience = notification.audience || {};
  const tierMatch =
    !audience.tiers?.length ||
    audience.tiers.includes(user.subscription?.tier || "free");
  const regionMatch =
    !audience.regions?.length ||
    audience.regions.includes(user.country || "IN");
  return !notification.recipient
    ? Boolean(audience.isGlobal) || (tierMatch && regionMatch)
    : true;
}

const listNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({
    $or: [{ recipient: req.user._id }, { recipient: null }],
  })
    .sort({ createdAt: -1 })
    .limit(Math.min(100, Number(req.query.limit) || 50))
    .lean();
  res.json({
    notifications: notifications.filter((notification) =>
      matchesAudience(notification, req.user),
    ),
  });
});

const markNotificationRead = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    res.status(400);
    throw new Error("Invalid notification ID");
  }
  const notification = await Notification.findOne({
    _id: req.params.id,
    $or: [{ recipient: req.user._id }, { recipient: null }],
  });
  if (
    !notification ||
    (notification.recipient === null &&
      !matchesAudience(notification, req.user))
  ) {
    res.status(404);
    throw new Error("Notification not found");
  }
  notification.readAt = new Date();
  await notification.save();
  res.json({ message: "Notification marked as read", notification });
});

async function createUserNotification({
  userId,
  title,
  body,
  type,
  metadata,
  session,
}) {
  return Notification.create(
    [
      {
        recipient: userId,
        title,
        body,
        type: type || "system",
        metadata: metadata || null,
      },
    ],
    session ? { session } : undefined,
  );
}

module.exports = {
  listNotifications,
  markNotificationRead,
  createUserNotification,
};
