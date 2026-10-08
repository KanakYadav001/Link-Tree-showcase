const mongoose = require('mongoose');
const { Schema } = mongoose;

const themeSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    category: { type: String, enum: ['india', 'global'], required: true, index: true },
    subCategory: String, // e.g. 'Navratri', 'Minimal', 'Gujarati Business' — open string, grows constantly

    tier: { type: String, enum: ['free', 'premium'], default: 'free', index: true },
    previewImageUrl: String,
    thumbnailUrl: String,

    // Mixed and deliberately unstructured at the DB layer — a Gaming theme's animation
    // config and a Minimal theme's config genuinely don't share a shape. The frontend
    // contract for this field lives in frontend/src/theme/themeTokens.js.
    settings: {
      background: Schema.Types.Mixed,
      typography: Schema.Types.Mixed,
      buttonStyle: Schema.Types.Mixed,
      layout: Schema.Types.Mixed,
      animations: Schema.Types.Mixed,
    },

    status: { type: String, enum: ['draft', 'published', 'unpublished'], default: 'draft', index: true },
    submittedAt: { type: Date, default: null }, // set when a designer submits a draft for review
    reviewedAt: { type: Date, default: null },
    reviewNotes: { type: String, default: null }, // Super Admin feedback on rejection

    isFeatured: { type: Boolean, default: false },
    scheduledReleaseAt: Date,

    // Incremented whenever a Profile applies this theme. A theme with usageCount > 0
    // can be unpublished but never hard-deleted — every profile using it would
    // otherwise silently lose its theme reference.
    usageCount: { type: Number, default: 0 },

    createdBy: { type: Schema.Types.ObjectId, ref: 'AdminUser', default: null }, // Super Admin author
    designer: { type: Schema.Types.ObjectId, ref: 'User', default: null }, // graphic designer who built it
  },
  { timestamps: true }
);

themeSchema.index({ category: 1, subCategory: 1, status: 1 });
themeSchema.index({ status: 1, submittedAt: 1 }); // moderation queue query

module.exports = mongoose.model('Theme', themeSchema);
