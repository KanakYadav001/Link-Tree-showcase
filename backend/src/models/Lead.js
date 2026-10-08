const mongoose = require("mongoose");
const { Schema } = mongoose;

const leadNoteSchema = new Schema(
  {
    author: { type: Schema.Types.ObjectId, ref: "User", required: true },
    body: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const leadSchema = new Schema(
  {
    profile: {
      type: Schema.Types.ObjectId,
      ref: "Profile",
      required: true,
      index: true,
    },
    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    name: { type: String, required: true, trim: true },
    email: String,
    phone: String,
    message: String,

    source: {
      type: String,
      enum: ["contact_form", "booking_form", "whatsapp_cta"],
      default: "contact_form",
    },
    relatedProduct: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      default: null,
    },

    status: {
      type: String,
      enum: ["new", "contacted", "converted", "archived"],
      default: "new",
      index: true,
    },

    // Nested staff notes log — narrow, Linktree-spec-only scope. Deliberately excludes
    // any CRM pipeline/stage/assignment machinery from the Link Tree CRM schema.
    notes: [leadNoteSchema],
  },
  { timestamps: true },
);

leadSchema.index({ owner: 1, status: 1, createdAt: -1 });

module.exports = mongoose.model("Lead", leadSchema);
