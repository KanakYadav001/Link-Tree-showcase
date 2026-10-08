const asyncHandler = require("express-async-handler");
const {
  Profile,
  Link,
  Lead,
  AnalyticsEvent,
  SocialLink,
  ContentBlock,
  Product,
} = require("../models");
const mongoose = require("mongoose");
const { createUserNotification } = require("./notificationController");

/**
 * Assembles a public page from Profile + its child collections. Reference
 * implementation for the linktree.bio/:slug route - mirrors the frontend's
 * PublicProfilePage.jsx, which currently renders MOCK_* data in this exact shape.
 */
const getProfileBySlug = asyncHandler(async (req, res) => {
  const profile = await Profile.findOne({
    slug: req.params.slug,
    status: "published",
  })
    .populate("appliedTheme")
    .lean();
  if (!profile) {
    res.status(404);
    throw new Error("Profile not found");
  }

  const now = new Date();

  const [links, socialLinks, contentBlocks] = await Promise.all([
    Link.find({
      profile: profile._id,
      isHidden: false,
      $and: [
        { $or: [{ scheduledStart: null }, { scheduledStart: { $lte: now } }] },
        { $or: [{ scheduledEnd: null }, { scheduledEnd: { $gte: now } }] },
      ],
    })
      .sort({ order: 1 })
      .lean(),
    SocialLink.find({ profile: profile._id }).lean(),
    ContentBlock.find({ profile: profile._id, isVisible: true })
      .sort({ order: 1 })
      .lean(),
  ]);

  res.json({
    profile,
    theme: profile.appliedTheme,
    links,
    socialLinks,
    contentBlocks,
  });
});

const getProfileProductsBySlug = asyncHandler(async (req, res) => {
  const profile = await Profile.findOne({
    slug: req.params.slug,
    status: "published",
  })
    .select("_id")
    .lean();
  if (!profile) {
    res.status(404);
    throw new Error("Profile not found");
  }

  const products = await Product.find({ profile: profile._id, isHidden: false })
    .select("-profile -owner -salesCount -digitalAssetUrl")
    .sort({ order: 1 })
    .lean();

  res.json({ message: "Profile products fetched successfully", products });
});
const createProfileLeadBySlug = asyncHandler(async (req, res) => {
  const profile = await Profile.findOne({
    slug: req.params.slug,
    status: "published",
  }).lean();

  if (!profile) {
    res.status(404);
    throw new Error("Profile not found");
  }

  const { name, email, phone, message, source, relatedProduct } = req.body;

  const lead = await Lead.create({
    profile: profile._id,
    owner: profile.owner,
    name,
    email,
    phone,
    message,
    source: source || "contact_form",
    relatedProduct: relatedProduct || null,
  });
  await createUserNotification({
    userId: profile.owner,
    title: "New lead received",
    body: `${name} submitted a new inquiry through your public page.`,
    type: "lead",
    metadata: { leadId: lead._id },
  });

  res.status(201).json({ message: "Profile lead created successfully", lead });
});
const recordLinkClickEvent = asyncHandler(async (req, res) => {
  const id = req.params.id;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error("Invalid link ID");
  }

  const link = await Link.findOne({ _id: id, isHidden: false }).lean();
  if (!link) {
    res.status(404);
    throw new Error("Link not found");
  }

  const profile = await Profile.findOne({
    _id: link.profile,
    status: "published",
  }).lean();

  if (!profile) {
    res.status(404);
    throw new Error("Profile not found");
  }

  if (link.scheduledStart && link.scheduledStart > new Date()) {
    res.status(400);
    throw new Error("Link is not yet active");
  }

  await AnalyticsEvent.create({
    profile: profile._id,
    link: link._id,
    type: "link_click",
    occurredAt: new Date(),
    referrer: req.get("Referrer") || null,
    country: req.headers["x-country"] || null,
    device: req.headers["x-device"] || "unknown",
    sessionId: req.headers["x-session-id"] || null,
  });

  res.json({ message: "Link click event recorded successfully" });
});

module.exports = {
  getProfileBySlug,
  getProfileProductsBySlug,
  createProfileLeadBySlug,
  recordLinkClickEvent,
};
