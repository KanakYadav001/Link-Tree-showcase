const asyncHandler = require("express-async-handler");
const mongoose = require("mongoose");
const { Campaign, Profile } = require("../models");

const TYPES = ["announcement", "banner", "coupon", "countdown"];
const CHANNELS = ["email", "sms", "whatsapp"];

async function ownerProfile(userId) {
  const profile = await Profile.findOne({ owner: userId }).select("_id").lean();
  if (!profile) {
    const error = new Error("Profile not found");
    error.statusCode = 404;
    throw error;
  }
  return profile;
}

function payload(body) {
  const {
    name,
    type = "announcement",
    channel,
    status = "draft",
    content = {},
    scheduledAt = null,
    isActive = false,
    couponCode = "",
    discount = "",
    countdownEndsAt = null,
  } = body || {};
  if (!name?.trim() || !TYPES.includes(type) || !CHANNELS.includes(channel))
    throw new Error("name, valid type, and valid channel are required");
  if (!["draft", "scheduled", "cancelled"].includes(status))
    throw new Error("Invalid campaign status");
  if (status === "scheduled" && !scheduledAt)
    throw new Error("scheduledAt is required for scheduled campaigns");
  if (type === "countdown" && !countdownEndsAt)
    throw new Error("countdownEndsAt is required for countdown campaigns");
  if (type === "coupon" && !couponCode?.trim())
    throw new Error("couponCode is required for coupon campaigns");
  return {
    name: name.trim(),
    type,
    channel,
    status,
    isActive: Boolean(isActive),
    content: {
      subject: String(content.subject || "").trim(),
      body: String(content.body || "").trim(),
    },
    scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
    couponCode: String(couponCode || "")
      .trim()
      .toUpperCase(),
    discount: String(discount || "").trim(),
    countdownEndsAt: countdownEndsAt ? new Date(countdownEndsAt) : null,
  };
}

const listCampaigns = asyncHandler(async (req, res) => {
  const profile = await ownerProfile(req.user._id);
  const query = { profile: profile._id };
  if (
    req.query.status &&
    ["draft", "scheduled", "sent", "cancelled"].includes(req.query.status)
  )
    query.status = req.query.status;
  if (req.query.type && TYPES.includes(req.query.type))
    query.type = req.query.type;
  const campaigns = await Campaign.find(query).sort({ createdAt: -1 }).lean();
  const now = new Date();
  res.json({
    campaigns: campaigns.map((campaign) => ({
      ...campaign,
      isCurrentlyActive:
        campaign.isActive &&
        campaign.status !== "cancelled" &&
        (!campaign.scheduledAt || campaign.scheduledAt <= now) &&
        (!campaign.countdownEndsAt || campaign.countdownEndsAt > now),
    })),
  });
});

const createCampaign = asyncHandler(async (req, res) => {
  const profile = await ownerProfile(req.user._id);
  const campaign = await Campaign.create({
    profile: profile._id,
    ...payload(req.body),
  });
  res.status(201).json({ message: "Campaign created successfully", campaign });
});

const updateCampaign = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    res.status(400);
    throw new Error("Invalid campaign ID");
  }
  const profile = await ownerProfile(req.user._id);
  const campaign = await Campaign.findOne({
    _id: req.params.id,
    profile: profile._id,
  });
  if (!campaign) {
    res.status(404);
    throw new Error("Campaign not found");
  }
  Object.assign(
    campaign,
    payload({
      ...campaign.toObject(),
      ...req.body,
      content: {
        ...campaign.content?.toObject?.(),
        ...campaign.content,
        ...(req.body.content || {}),
      },
    }),
  );
  await campaign.save();
  res.json({ message: "Campaign updated successfully", campaign });
});

const archiveCampaign = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    res.status(400);
    throw new Error("Invalid campaign ID");
  }
  const profile = await ownerProfile(req.user._id);
  const campaign = await Campaign.findOneAndUpdate(
    { _id: req.params.id, profile: profile._id },
    { $set: { status: "cancelled", isActive: false } },
    { new: true },
  );
  if (!campaign) {
    res.status(404);
    throw new Error("Campaign not found");
  }
  res.json({ message: "Campaign archived successfully", campaign });
});

module.exports = {
  listCampaigns,
  createCampaign,
  updateCampaign,
  archiveCampaign,
};
