const mongoose = require("mongoose");
const { Schema } = mongoose;

const campaignSchema = new Schema(
  {
    profile: {
      type: Schema.Types.ObjectId,
      ref: "Profile",
      required: true,
      index: true,
    },

    name: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ["announcement", "banner", "coupon", "countdown"],
      default: "announcement",
    },
    channel: {
      type: String,
      enum: ["email", "sms", "whatsapp"],
      required: true,
    },
    status: {
      type: String,
      enum: ["draft", "scheduled", "sent", "cancelled"],
      default: "draft",
      index: true,
    },
    isActive: { type: Boolean, default: false, index: true },

    content: { subject: String, body: String },
    scheduledAt: { type: Date, default: null },
    sentAt: { type: Date, default: null },
    couponCode: { type: String, trim: true, uppercase: true, default: "" },
    discount: { type: String, trim: true, default: "" },
    countdownEndsAt: { type: Date, default: null },

    // Denormalized send-result cache — recomputed from the provider's delivery
    // webhook, never treated as authoritative for billing.
    stats: {
      recipientCount: { type: Number, default: 0 },
      sentCount: { type: Number, default: 0 },
      openedCount: { type: Number, default: 0 },
      clickedCount: { type: Number, default: 0 },
    },
  },
  { timestamps: true },
);

campaignSchema.index({ profile: 1, status: 1 });

module.exports = mongoose.model("Campaign", campaignSchema);
