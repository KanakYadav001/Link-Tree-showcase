const mongoose = require("mongoose");
const asyncHandler = require("express-async-handler");
const { Theme, AuditLog, Notification } = require("../models");

const slugify = (text) =>
  text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

async function generateUniqueSlug(name, Model) {
  let baseSlug = slugify(name);
  if (!baseSlug) baseSlug = "theme";

  let slug = baseSlug;
  let counter = 0;

  while (true) {
    const existing = await Model.exists({ slug });
    if (!existing) {
      return slug;
    }
    counter++;
    slug = `${baseSlug}-${counter}`;
  }
}

// ========== GET /api/themes: List published themes, optionally filterable by category and tier ==========
const getPublishedThemes = asyncHandler(async (req, res) => {
  const { category, tier } = req.query;
  const filter = { status: "published" };

  if (category) {
    if (!["india", "global"].includes(category)) {
      res.status(400);
      throw new Error("Category must be 'india' or 'global'");
    }
    filter.category = category;
  }

  if (tier) {
    if (!["free", "premium"].includes(tier)) {
      res.status(400);
      throw new Error("Tier must be 'free' or 'premium'");
    }
    filter.tier = tier;
  }

  const themes = await Theme.find(filter)
    .sort({ isFeatured: -1, createdAt: -1 })
    .lean();

  res.json({ themes });
});

// ========== GET /api/themes/mine: List themes where designer = req.user._id ==========
const getDesignerThemes = asyncHandler(async (req, res) => {
  const themes = await Theme.find({ designer: req.user._id })
    .sort({ createdAt: -1 })
    .lean();

  res.json({ themes });
});

// ========== POST /api/themes/mine: Create a new theme draft with a generated unique slug and retry handling for concurrent duplicates ==========
const createThemeDraft = asyncHandler(async (req, res) => {
  const {
    name,
    category,
    subCategory,
    settings,
    previewImageUrl,
    thumbnailUrl,
    tier,
  } = req.body;

  if (!name || !category) {
    res.status(400);
    throw new Error("Name and category are required");
  }

  if (!["india", "global"].includes(category)) {
    res.status(400);
    throw new Error("Category must be 'india' or 'global'");
  }

  if (tier && !["free", "premium"].includes(tier)) {
    res.status(400);
    throw new Error("Tier must be 'free' or 'premium'");
  }

  let theme;
  let attempts = 0;
  const maxAttempts = 5;

  while (attempts < maxAttempts) {
    const slug = await generateUniqueSlug(name, Theme);
    try {
      theme = await Theme.create({
        name,
        slug,
        category,
        subCategory,
        settings,
        previewImageUrl,
        thumbnailUrl,
        tier: tier || "free",
        status: "draft",
        designer: req.user._id,
      });
      break;
    } catch (error) {
      // ========== Catch E11000 duplicate key error on slug for retries ==========
      if (error.code === 11000 && error.keyPattern?.slug) {
        attempts++;
        continue;
      }
      throw error;
    }
  }

  if (!theme) {
    res.status(409);
    throw new Error(
      "Slug collision limit reached. Please try with a slightly different name.",
    );
  }

  res.status(201).json({ theme });
});

// ========== PATCH /api/themes/mine/:id: Update an existing draft theme. Only allowed if status is 'draft', not submitted, and user is the owner ==========
const updateThemeDraft = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const {
    name,
    category,
    subCategory,
    settings,
    previewImageUrl,
    thumbnailUrl,
    tier,
  } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error("Invalid theme ID format");
  }

  const theme = await Theme.findById(id);

  if (!theme) {
    res.status(404);
    throw new Error("Theme not found");
  }

  if (theme.designer?.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("You are not authorized to edit this theme");
  }

  if (theme.status !== "draft" || theme.submittedAt !== null) {
    res.status(400);
    throw new Error(
      "Only draft themes that are not currently submitted can be updated",
    );
  }

  if (category && !["india", "global"].includes(category)) {
    res.status(400);
    throw new Error("Category must be 'india' or 'global'");
  }

  if (tier && !["free", "premium"].includes(tier)) {
    res.status(400);
    throw new Error("Tier must be 'free' or 'premium'");
  }

  if (name && name !== theme.name) {
    theme.name = name;
    theme.slug = await generateUniqueSlug(name, Theme);
  }

  if (category) theme.category = category;
  if (subCategory !== undefined) theme.subCategory = subCategory;
  if (settings) theme.settings = settings;
  if (previewImageUrl !== undefined) theme.previewImageUrl = previewImageUrl;
  if (thumbnailUrl !== undefined) theme.thumbnailUrl = thumbnailUrl;
  if (tier) theme.tier = tier;

  let savedTheme;
  let attempts = 0;
  const maxAttempts = 5;

  while (attempts < maxAttempts) {
    try {
      savedTheme = await theme.save();
      break;
    } catch (error) {
      // ========== Handle concurrent slug duplicate error on rename save ==========
      if (error.code === 11000 && error.keyPattern?.slug && name) {
        attempts++;
        theme.slug = await generateUniqueSlug(name, Theme);
        continue;
      }
      throw error;
    }
  }

  if (!savedTheme) {
    res.status(409);
    throw new Error("Slug collision during update retry. Please try again.");
  }

  res.json({ theme: savedTheme });
});

// ========== POST /api/themes/mine/:id/submit: Submit a draft theme for admin review ==========
const submitThemeForReview = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error("Invalid theme ID format");
  }

  const theme = await Theme.findById(id);

  if (!theme) {
    res.status(404);
    throw new Error("Theme not found");
  }

  if (theme.designer?.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("You are not authorized to submit this theme");
  }

  if (theme.status !== "draft" || theme.submittedAt !== null) {
    res.status(400);
    throw new Error(
      "Only draft themes that are not already submitted can be submitted for review",
    );
  }

  theme.submittedAt = new Date();
  theme.reviewNotes = null;
  await theme.save();

  res.json({ message: "Theme submitted for review successfully", theme });
});

// ========== GET /api/admin/themes/queue: List pending draft themes submitted for review ==========
const getPendingThemesQueue = asyncHandler(async (req, res) => {
  const themes = await Theme.find({
    status: "draft",
    submittedAt: { $ne: null },
  })
    .sort({ submittedAt: 1 })
    .lean();

  res.json({ themes });
});

// ========== POST /api/admin/themes/:id/approve: Approve and publish a pending theme. Executed within a Mongoose transaction ==========
const approveTheme = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error("Invalid theme ID format");
  }

  const theme = await Theme.findById(id);

  if (!theme) {
    res.status(404);
    throw new Error("Theme not found");
  }

  if (theme.status !== "draft" || theme.submittedAt === null) {
    res.status(400);
    throw new Error("Theme is not in the pending review queue");
  }

  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    theme.status = "published";
    theme.reviewedAt = new Date();
    theme.reviewNotes = null;
    await theme.save({ session });

    await AuditLog.create(
      [
        {
          actorType: "AdminUser",
          actor: req.admin._id,
          action: "theme.approve",
          targetModel: "Theme",
          targetId: theme._id,
          ipAddress: req.ip,
        },
      ],
      { session },
    );
    await Notification.create(
      [
        {
          title: "Theme marketplace updated",
          body: `The theme "${theme.name}" was approved and published.`,
          type: "moderation",
          createdBy: req.admin._id,
          sentAt: new Date(),
          audience: { isGlobal: true },
        },
      ],
      { session },
    );

    await session.commitTransaction();
    res.json({ message: "Theme approved and published successfully", theme });
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
});

// ========== POST /api/admin/themes/:id/reject: Reject a pending theme submission with notes. Executed within a Mongoose transaction ==========
const rejectTheme = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { reviewNotes } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error("Invalid theme ID format");
  }

  if (!reviewNotes || !reviewNotes.trim()) {
    res.status(400);
    throw new Error("Review notes are required for rejection");
  }

  const theme = await Theme.findById(id);

  if (!theme) {
    res.status(404);
    throw new Error("Theme not found");
  }

  if (theme.status !== "draft" || theme.submittedAt === null) {
    res.status(400);
    throw new Error("Theme is not in the pending review queue");
  }

  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    theme.submittedAt = null; // ========== Reset queue state, stays draft ==========
    theme.reviewedAt = new Date();
    theme.reviewNotes = reviewNotes;
    await theme.save({ session });

    await AuditLog.create(
      [
        {
          actorType: "AdminUser",
          actor: req.admin._id,
          action: "theme.reject",
          targetModel: "Theme",
          targetId: theme._id,
          metadata: { reviewNotes },
          ipAddress: req.ip,
        },
      ],
      { session },
    );
    await Notification.create(
      [
        {
          title: "Theme review completed",
          body: `The theme "${theme.name}" was returned with review feedback.`,
          type: "moderation",
          createdBy: req.admin._id,
          sentAt: new Date(),
          audience: { isGlobal: true },
        },
      ],
      { session },
    );

    await session.commitTransaction();
    res.json({ message: "Theme rejected successfully", theme });
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
});

module.exports = {
  getPublishedThemes,
  getDesignerThemes,
  createThemeDraft,
  updateThemeDraft,
  submitThemeForReview,
  getPendingThemesQueue,
  approveTheme,
  rejectTheme,
};
