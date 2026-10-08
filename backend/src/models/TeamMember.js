const mongoose = require("mongoose");
const { Schema } = mongoose;

const teamMemberSchema = new Schema(
  {
    businessOwner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    invitedUser: { type: Schema.Types.ObjectId, ref: "User", default: null }, // set once the invite is accepted
    inviteEmail: { type: String, required: true, lowercase: true, trim: true }, // set before acceptance

    role: { type: String, enum: ["editor", "viewer"], default: "editor" },
    status: {
      type: String,
      enum: ["pending", "active", "removed"],
      default: "pending",
      index: true,
    },

    invitedAt: { type: Date, default: Date.now },
    acceptedAt: { type: Date, default: null },
    inviteTokenHash: { type: String, select: false, default: null },
    inviteExpiresAt: { type: Date, default: null },
  },
  { timestamps: true },
);

teamMemberSchema.index({ businessOwner: 1, inviteEmail: 1 }, { unique: true });

module.exports = mongoose.model("TeamMember", teamMemberSchema);
