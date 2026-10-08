const mongoose = require("mongoose");
const { Schema } = mongoose;

const notificationSchema = new Schema(
  {
    title: { type: String, required: true },
    body: { type: String, required: true },
    recipient: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    readAt: { type: Date, default: null },
    type: { type: String, default: "system" },
    metadata: { type: Schema.Types.Mixed, default: null },

    // Targeting is closed-enum, not a free-text query, so delivery stays predictable —
    // "everyone on business tier in India" rather than an ad-hoc filter per broadcast.
    audience: {
      tiers: [
        { type: String, enum: ["free", "premium", "business", "enterprise"] },
      ],
      regions: [String], // ISO-3166 alpha-2, empty = all regions
      isGlobal: { type: Boolean, default: false },
    },

    createdBy: { type: Schema.Types.ObjectId, ref: "AdminUser", default: null },
    sentAt: { type: Date, default: null },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Notification", notificationSchema);
