const mongoose = require('mongoose');
const { Schema } = mongoose;

const auditLogSchema = new Schema(
  {
    // Polymorphic actor: the action was taken by either a public User or an internal
    // AdminUser. Reserved for this genuine either/or case, same pattern as Transaction.
    actorType: { type: String, enum: ['User', 'AdminUser'], required: true },
    actor: { type: Schema.Types.ObjectId, required: true, refPath: 'actorType' },

    action: { type: String, required: true }, // e.g. 'theme.approve', 'user.suspend', 'plan.update'

    // Points at whatever document the action affected. targetModel is intentionally a
    // free string (not an enum) — new target collections shouldn't require a migration
    // just to be auditable.
    targetModel: { type: String, required: true },
    targetId: { type: Schema.Types.ObjectId, required: true },

    metadata: { type: Schema.Types.Mixed, default: null }, // before/after snapshot, request context, etc.
    ipAddress: String,
  },
  // createdAt IS the event time and is treated as immutable — no updatedAt needed,
  // an audit entry is never edited after the fact.
  { timestamps: { createdAt: true, updatedAt: false } }
);

auditLogSchema.index({ actorType: 1, actor: 1, createdAt: -1 });
auditLogSchema.index({ targetModel: 1, targetId: 1 });

// Retained 2 years, balancing audit/compliance needs against unbounded growth.
auditLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 365 * 2 });

module.exports = mongoose.model('AuditLog', auditLogSchema);
