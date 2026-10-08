const mongoose = require("mongoose");
const { Schema } = mongoose;

const analyticsEventSchema = new Schema(
  {
    profile: {
      type: Schema.Types.ObjectId,
      ref: "Profile",
      required: true,
      index: true,
    },
    link: { type: Schema.Types.ObjectId, ref: "Link", default: null },
    product: { type: Schema.Types.ObjectId, ref: "Product", default: null },

    type: {
      type: String,
      enum: [
        "page_view",
        "profile_view",
        "link_click",
        "product_view",
        "product_click",
        "purchase",
        "lead_submitted",
      ],
      required: true,
    },

    quantity: { type: Number, default: 1, min: 1 },

    // Domain timestamp, not createdAt — this IS the moment that matters for analytics,
    // independent of when the write itself lands (queue lag, retries, etc).
    occurredAt: { type: Date, default: Date.now, index: true },

    referrer: String,
    country: String,
    device: {
      type: String,
      enum: ["mobile", "desktop", "tablet", "unknown"],
      default: "unknown",
    },
    sessionId: String, // client-generated, used only for unique-visitor rollup, never joined to User
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

// Raw events retained 180 days — after that only the AnalyticsDailyStat rollup matters.
analyticsEventSchema.index(
  { occurredAt: 1 },
  { expireAfterSeconds: 60 * 60 * 24 * 180 },
);
analyticsEventSchema.index({ profile: 1, type: 1, occurredAt: -1 });

module.exports = mongoose.model("AnalyticsEvent", analyticsEventSchema);
