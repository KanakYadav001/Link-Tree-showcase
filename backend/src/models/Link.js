const mongoose = require("mongoose");
const { Schema } = mongoose;

const linkSchema = new Schema(
  {
    profile: {
      type: Schema.Types.ObjectId,
      ref: "Profile",
      required: true,
      index: true,
    },
    contentBlock: {
      type: Schema.Types.ObjectId,
      ref: "ContentBlock",
      default: null,
    }, // optional grouping

    title: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
    thumbnailUrl: { type: String, trim: true, default: "" },
    description: { type: String, trim: true, maxlength: 160, default: "" },
    type: {
      type: String,
      enum: [
        "website",
        "instagram",
        "facebook",
        "whatsapp",
        "youtube",
        "linkedin",
        "telegram",
        "maps",
        "booking",
        "payment",
        "custom",
      ],
      default: "custom",
    },
    iconKey: String,

    order: { type: Number, default: 0 },
    isPinned: { type: Boolean, default: false },
    isFeatured: { type: Boolean, default: false },
    isHidden: { type: Boolean, default: false },

    scheduledStart: Date, // visibility window computed at read time, not stored as a status
    scheduledEnd: Date,

    // Denormalized, but never updated on the redirect request path — only the analytics
    // queue worker increments it. The redirect itself must stay sub-50ms.
    clickCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);

linkSchema.index({ profile: 1, order: 1 });

module.exports = mongoose.model("Link", linkSchema);
