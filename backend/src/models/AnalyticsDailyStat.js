const mongoose = require("mongoose");
const { Schema } = mongoose;

const analyticsDailyStatSchema = new Schema(
  {
    profile: {
      type: Schema.Types.ObjectId,
      ref: "Profile",
      required: true,
      index: true,
    },
    date: { type: String, required: true }, // 'YYYY-MM-DD', UTC — string key keeps upserts simple and timezone-unambiguous

    totalVisits: { type: Number, default: 0 },
    uniqueVisitors: { type: Number, default: 0 },
    totalClicks: { type: Number, default: 0 },
    totalProductViews: { type: Number, default: 0 },
    totalProductClicks: { type: Number, default: 0 },
    totalPurchases: { type: Number, default: 0 },
    totalLeads: { type: Number, default: 0 },

    trafficSources: { type: Schema.Types.Mixed, default: {} }, // { direct: n, instagram: n, google: n, ... }
    devices: { type: Schema.Types.Mixed, default: {} }, // { mobile: n, desktop: n, tablet: n, unknown: n }

    topLinks: [
      {
        link: { type: Schema.Types.ObjectId, ref: "Link" },
        clicks: Number,
      },
    ],
    topProducts: [
      {
        product: { type: Schema.Types.ObjectId, ref: "Product" },
        views: Number,
        purchases: Number,
      },
    ],
  },
  { timestamps: true },
);

// One rollup document per profile per day — the background job upserts on this key.
// Every dashboard reads ONLY this collection, never raw AnalyticsEvent, so load time
// stays flat regardless of profile traffic volume.
analyticsDailyStatSchema.index({ profile: 1, date: 1 }, { unique: true });

module.exports = mongoose.model("AnalyticsDailyStat", analyticsDailyStatSchema);
