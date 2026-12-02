const mongoose = require("mongoose");
const { Schema } = mongoose;

const ctaButtonSchema = new Schema(
  {
    label: { type: String, trim: true, maxlength: 40 },
    type: {
      type: String,
      enum: ["contact", "shop", "whatsapp", "booking", "custom"],
      default: "custom",
    },
    url: { type: String, trim: true },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { _id: false },
);

const profileSchema = new Schema(
  {
    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    }, // linktree.bio/<slug>
    displayName: { type: String, trim: true, maxlength: 100 },
    bio: { type: String, trim: true, maxlength: 500 },

    media: {
      profilePhotoUrl: { type: String, default: null },
      profilePhotoPosition: {
        x: { type: Number, min: 0, max: 100, default: 50 },
        y: { type: Number, min: 0, max: 100, default: 50 },
        scale: { type: Number, min: 1, max: 3, default: 1 },
      },
      businessLogoUrl: { type: String, default: null },
      coverImageUrl: { type: String, default: null },
      coverImagePosition: {
        x: { type: Number, min: 0, max: 100, default: 50 },
        y: { type: Number, min: 0, max: 100, default: 50 },
        scale: { type: Number, min: 1, max: 3, default: 1 },
      },
    },

    contact: {
      email: { type: String, trim: true },
      phone: { type: String, trim: true },
      whatsapp: { type: String, trim: true },
      location: { type: String, trim: true },
      website: { type: String, trim: true },
    },

    ctaButtons: [ctaButtonSchema],

    appliedTheme: { type: Schema.Types.ObjectId, ref: "Theme", required: true },

    // Per-user tweaks layered ON TOP of the theme's base settings (Theme.settings).
    // Keeps the shared theme document clean while still allowing personalization.
    themeOverrides: {
      typography: { type: String, default: null },
      buttonStyle: { type: String, default: null },
      customCss: { type: Schema.Types.Mixed, default: null }, // sanitized server-side before persist
    },

    // 1:1 with Profile, embedded rather than a separate collection — no independent
    // lifecycle or query pattern justifies its own document.
    qrCode: {
      imageUrl: { type: String, default: null },
      generatedAt: { type: Date, default: null },
      downloadCount: { type: Number, default: 0 },
    },

    customDomain: {
      type: Schema.Types.ObjectId,
      ref: "CustomDomain",
      default: null,
    },

    status: {
      type: String,
      enum: ["draft", "published", "unpublished"],
      default: "published",
      index: true,
    },
    publishedAt: { type: Date, default: null },

    // Denormalized read-optimized counters. Source of truth is AnalyticsEvent /
    // AnalyticsDailyStat; these are refreshed by the rollup job, not written
    // directly on every visit, to avoid hot-document write contention.
    stats: {
      totalVisits: { type: Number, default: 0 },
      totalClicks: { type: Number, default: 0 },
    },
  },
  { timestamps: true },
);

profileSchema.index({ owner: 1 }, { unique: true });
profileSchema.index({ slug: 1 }, { unique: true });
profileSchema.index({ status: 1 });

module.exports = mongoose.model("Profile", profileSchema);
