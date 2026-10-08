const mongoose = require('mongoose');
const { Schema } = mongoose;

const customDomainSchema = new Schema(
  {
    profile: { type: Schema.Types.ObjectId, ref: 'Profile', required: true, unique: true, index: true },
    domain: { type: String, required: true, unique: true, lowercase: true, trim: true },

    verificationStatus: { type: String, enum: ['pending', 'verified', 'failed'], default: 'pending', index: true },
    verificationToken: { type: String, select: false },
    verifiedAt: { type: Date, default: null },

    dnsRecords: [{ type: { type: String }, name: String, value: String }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('CustomDomain', customDomainSchema);
