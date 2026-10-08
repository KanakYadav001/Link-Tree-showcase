const mongoose = require("mongoose");
const { Schema } = mongoose;

const socialLinkSchema = new Schema(
  {
    profile: {
      type: Schema.Types.ObjectId,
      ref: "Profile",
      required: true,
      index: true,
    },
    platform: {
      type: String,
      enum: [
        "instagram",
        "facebook",
        "youtube",
        "linkedin",
        "x",
        "pinterest",
        "telegram",
        "whatsapp",
        "email",
        "spotify",
        "github",
      ],
      required: true,
    },
    order: { type: Number, default: 0 },
    handleOrUrl: { type: String, required: true, trim: true },
    isVisible: { type: Boolean, default: true },
    isHighlighted: { type: Boolean, default: false },
    connectedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

// Prevents a profile from having two competing handles for the same platform,
// enforced at the database level rather than relying on the UI.
socialLinkSchema.index({ profile: 1, platform: 1 }, { unique: true });

module.exports = mongoose.model("SocialLink", socialLinkSchema);
