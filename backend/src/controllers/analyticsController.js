const mongoose = require("mongoose");
const asyncHandler = require("express-async-handler");
const {
  AnalyticsEvent,
  AnalyticsDailyStat,
  Link,
  Profile,
} = require("../models");

const PERIOD_DAYS = {
  today: 1,
  7: 7,
  "7 days": 7,
  30: 30,
  "30 days": 30,
  90: 90,
  "90 days": 90,
};
const EVENT_TYPES = new Set([
  "page_view",
  "profile_view",
  "link_click",
  "product_view",
  "product_click",
  "purchase",
  "lead_submitted",
]);
const DEVICE_TYPES = new Set(["mobile", "desktop", "tablet", "unknown"]);

function getPeriodDays(value) {
  const normalized = String(value || "30")
    .trim()
    .toLowerCase();
  const days = PERIOD_DAYS[normalized] || Number(normalized);
  return [1, 7, 30, 90].includes(days) ? days : 30;
}

function getDateRange(days, end = new Date()) {
  const endDate = new Date(end);
  const endExclusive = new Date(
    Date.UTC(
      endDate.getUTCFullYear(),
      endDate.getUTCMonth(),
      endDate.getUTCDate() + 1,
    ),
  );
  const start = new Date(endExclusive);
  start.setUTCDate(start.getUTCDate() - days);
  return {
    start,
    endExclusive,
    startKey: dateKey(start),
    endKey: dateKey(new Date(endExclusive.getTime() - 1)),
  };
}

function dateKey(value) {
  return new Date(value).toISOString().slice(0, 10);
}

function sourceKey(referrer) {
  if (!referrer) return "direct";
  try {
    const host = new URL(referrer).hostname.replace(/^www\./, "").toLowerCase();
    if (host.includes("instagram")) return "instagram";
    if (host.includes("youtube") || host.includes("youtu.be")) return "youtube";
    if (host.includes("google")) return "google";
    if (host.includes("linkedin")) return "linkedin";
    if (host.includes("facebook")) return "facebook";
    return host || "other";
  } catch {
    return "other";
  }
}

function eventCount(type, quantity = 1) {
  return type === "purchase" ? Math.max(1, Number(quantity) || 1) : 1;
}

async function getOwnerProfile(userId) {
  const profile = await Profile.findOne({ owner: userId })
    .select("_id slug status")
    .lean();
  if (!profile) {
    const error = new Error("Profile not found");
    error.status = 404;
    throw error;
  }
  return profile;
}

async function resolveEventProfile({ profileId, profileSlug, user }) {
  if (profileId && !mongoose.Types.ObjectId.isValid(profileId)) {
    const error = new Error("Invalid profile ID");
    error.status = 400;
    throw error;
  }

  const profile = await Profile.findOne({
    ...(profileId
      ? { _id: profileId }
      : {
          slug: String(profileSlug || "")
            .trim()
            .toLowerCase(),
        }),
    status: "published",
  })
    .select("_id owner slug status")
    .lean();

  if (!profile) {
    const error = new Error("Published profile not found");
    error.status = 404;
    throw error;
  }

  if (user && profile.owner && String(profile.owner) !== String(user._id)) {
    const ownerProfile = await Profile.findOne({ owner: user._id })
      .select("_id")
      .lean();
    if (!ownerProfile || String(ownerProfile._id) !== String(profile._id)) {
      const error = new Error(
        "Profile does not belong to the authenticated user",
      );
      error.status = 403;
      throw error;
    }
  }

  return profile;
}

const recordEvent = asyncHandler(async (req, res) => {
  const {
    type,
    profileId,
    profileSlug,
    linkId,
    productId,
    occurredAt,
    referrer,
    country,
    device,
    sessionId,
    quantity,
  } = req.body || {};

  if (!EVENT_TYPES.has(type)) {
    res.status(400);
    throw new Error("Invalid analytics event type");
  }
  if (device && !DEVICE_TYPES.has(device)) {
    res.status(400);
    throw new Error("Invalid device type");
  }

  const profile = await resolveEventProfile({
    profileId,
    profileSlug,
    user: req.user,
  });
  const event = {
    profile: profile._id,
    type,
    occurredAt: occurredAt ? new Date(occurredAt) : new Date(),
    referrer: referrer || null,
    country: country || null,
    device: device || "unknown",
    sessionId: sessionId || null,
    quantity: type === "purchase" ? Math.max(1, Number(quantity) || 1) : 1,
  };

  if (
    Number.isNaN(event.occurredAt.getTime()) ||
    event.occurredAt > new Date()
  ) {
    res.status(400);
    throw new Error("Invalid occurredAt value");
  }

  if (["link_click"].includes(type)) {
    if (!mongoose.Types.ObjectId.isValid(linkId)) {
      res.status(400);
      throw new Error("A valid linkId is required for link clicks");
    }
    const link = await Link.findOne({
      _id: linkId,
      profile: profile._id,
      isHidden: false,
    })
      .select("_id")
      .lean();
    if (!link) {
      res.status(404);
      throw new Error("Link not found for this profile");
    }
    event.link = link._id;
  }

  if (["product_view", "product_click", "purchase"].includes(type)) {
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      res.status(400);
      throw new Error("A valid productId is required for product events");
    }
    const { Product } = require("../models");
    const product = await Product.findOne({
      _id: productId,
      profile: profile._id,
      isHidden: false,
    })
      .select("_id")
      .lean();
    if (!product) {
      res.status(404);
      throw new Error("Product not found for this profile");
    }
    event.product = product._id;
  }

  const created = await AnalyticsEvent.create(event);
  res
    .status(201)
    .json({
      message: "Analytics event recorded successfully",
      eventId: created._id,
    });
});

async function rollupProfile(profileId, range) {
  const match = {
    profile: profileId,
    occurredAt: { $gte: range.start, $lt: range.endExclusive },
  };
  const [counts, visitors, sources, devices, links, products] =
    await Promise.all([
      AnalyticsEvent.aggregate([
        { $match: match },
        {
          $group: {
            _id: {
              date: {
                $dateToString: {
                  format: "%Y-%m-%d",
                  date: "$occurredAt",
                  timezone: "UTC",
                },
              },
              type: "$type",
            },
            count: { $sum: 1 },
            quantity: { $sum: "$quantity" },
          },
        },
      ]),
      AnalyticsEvent.aggregate([
        { $match: { ...match, sessionId: { $nin: [null, ""] } } },
        {
          $group: {
            _id: {
              date: {
                $dateToString: {
                  format: "%Y-%m-%d",
                  date: "$occurredAt",
                  timezone: "UTC",
                },
              },
              sessionId: "$sessionId",
            },
          },
        },
        { $group: { _id: "$_id.date", uniqueVisitors: { $sum: 1 } } },
      ]),
      AnalyticsEvent.aggregate([
        { $match: match },
        {
          $project: {
            date: {
              $dateToString: {
                format: "%Y-%m-%d",
                date: "$occurredAt",
                timezone: "UTC",
              },
            },
            referrer: 1,
            type: 1,
          },
        },
        { $match: { type: { $in: ["page_view", "profile_view"] } } },
        {
          $group: {
            _id: { date: "$date", referrer: "$referrer" },
            count: { $sum: 1 },
          },
        },
      ]),
      AnalyticsEvent.aggregate([
        { $match: { ...match, type: { $in: ["page_view", "profile_view"] } } },
        {
          $group: {
            _id: {
              date: {
                $dateToString: {
                  format: "%Y-%m-%d",
                  date: "$occurredAt",
                  timezone: "UTC",
                },
              },
              device: "$device",
            },
            count: { $sum: 1 },
          },
        },
      ]),
      AnalyticsEvent.aggregate([
        { $match: { ...match, type: "link_click", link: { $ne: null } } },
        {
          $group: {
            _id: {
              date: {
                $dateToString: {
                  format: "%Y-%m-%d",
                  date: "$occurredAt",
                  timezone: "UTC",
                },
              },
              link: "$link",
            },
            clicks: { $sum: 1 },
          },
        },
      ]),
      AnalyticsEvent.aggregate([
        {
          $match: {
            ...match,
            type: { $in: ["product_view", "product_click", "purchase"] },
            product: { $ne: null },
          },
        },
        {
          $group: {
            _id: {
              date: {
                $dateToString: {
                  format: "%Y-%m-%d",
                  date: "$occurredAt",
                  timezone: "UTC",
                },
              },
              product: "$product",
              type: "$type",
            },
            count: { $sum: 1 },
            quantity: { $sum: "$quantity" },
          },
        },
      ]),
    ]);

  const byDate = new Map();
  function day(date) {
    if (!byDate.has(date))
      byDate.set(date, {
        totalVisits: 0,
        uniqueVisitors: 0,
        totalClicks: 0,
        totalProductViews: 0,
        totalProductClicks: 0,
        totalPurchases: 0,
        totalLeads: 0,
        trafficSources: {},
        devices: {},
        topLinks: [],
        topProducts: [],
      });
    return byDate.get(date);
  }
  counts.forEach(({ _id, count, quantity }) => {
    const item = day(_id.date);
    if (["page_view", "profile_view"].includes(_id.type))
      item.totalVisits += count;
    if (_id.type === "link_click") item.totalClicks += count;
    if (_id.type === "product_view") item.totalProductViews += count;
    if (_id.type === "product_click") item.totalProductClicks += count;
    if (_id.type === "purchase") item.totalPurchases += count;
    if (_id.type === "lead_submitted") item.totalLeads += count;
    void quantity;
  });
  visitors.forEach(({ _id, uniqueVisitors }) => {
    day(_id).uniqueVisitors = uniqueVisitors;
  });
  sources.forEach(({ _id, count }) => {
    const item = day(_id.date);
    const key = sourceKey(_id.referrer);
    item.trafficSources[key] = (item.trafficSources[key] || 0) + count;
  });
  devices.forEach(({ _id, count }) => {
    const item = day(_id.date);
    item.devices[_id.device || "unknown"] =
      (item.devices[_id.device || "unknown"] || 0) + count;
  });
  links.forEach(({ _id, clicks }) => {
    day(_id.date).topLinks.push({ link: _id.link, clicks });
  });
  products.forEach(({ _id, count }) => {
    const item = day(_id.date);
    const existing = item.topProducts.find(
      (product) => String(product.product) === String(_id.product),
    );
    if (existing) {
      if (_id.type === "product_view") existing.views += count;
      if (_id.type === "purchase") existing.purchases += count;
    } else {
      item.topProducts.push({
        product: _id.product,
        views: _id.type === "product_view" ? count : 0,
        purchases: _id.type === "purchase" ? count : 0,
      });
    }
  });

  const operations = [...byDate.entries()].map(([date, values]) => ({
    updateOne: {
      filter: { profile: profileId, date },
      update: { $set: values },
      upsert: true,
    },
  }));
  if (operations.length) await AnalyticsDailyStat.bulkWrite(operations);
}

function dateKeys(start, endExclusive) {
  const keys = [];
  for (
    let cursor = new Date(start);
    cursor < endExclusive;
    cursor.setUTCDate(cursor.getUTCDate() + 1)
  )
    keys.push(dateKey(cursor));
  return keys;
}

function fillDailyStats(stats, range) {
  const byDate = new Map(stats.map((stat) => [stat.date, stat]));
  return dateKeys(range.start, range.endExclusive).map(
    (date) =>
      byDate.get(date) || {
        date,
        totalVisits: 0,
        uniqueVisitors: 0,
        totalClicks: 0,
        totalProductViews: 0,
        totalProductClicks: 0,
        totalPurchases: 0,
        totalLeads: 0,
        trafficSources: {},
        devices: {},
        topLinks: [],
        topProducts: [],
      },
  );
}

function sumObject(stats, key) {
  return stats.reduce((result, stat) => {
    Object.entries(stat[key] || {}).forEach(([name, value]) => {
      result[name] = (result[name] || 0) + Number(value || 0);
    });
    return result;
  }, {});
}

function percentList(values) {
  const total =
    Object.values(values).reduce((sum, value) => sum + value, 0) || 1;
  return Object.entries(values)
    .sort((a, b) => b[1] - a[1])
    .map(([source, count]) => ({
      source,
      visitors: Math.round((count / total) * 100),
    }));
}

const getDailyAnalytics = asyncHandler(async (req, res) => {
  const profile = await getOwnerProfile(req.user._id);
  const range = getDateRange(getPeriodDays(req.query.period));
  await rollupProfile(profile._id, range);
  const stats = await AnalyticsDailyStat.find({
    profile: profile._id,
    date: { $gte: range.startKey, $lte: range.endKey },
  })
    .sort({ date: 1 })
    .lean();
  res.json({
    period: getPeriodDays(req.query.period),
    startDate: range.startKey,
    endDate: range.endKey,
    daily: fillDailyStats(stats, range),
  });
});

const getAnalyticsOverview = asyncHandler(async (req, res) => {
  const profile = await getOwnerProfile(req.user._id);
  const days = getPeriodDays(req.query.period);
  const range = getDateRange(days);
  const previousRange = getDateRange(days, new Date(range.start.getTime() - 1));
  await Promise.all([
    rollupProfile(profile._id, range),
    rollupProfile(profile._id, previousRange),
  ]);
  const [stats, previousStats] = await Promise.all([
    AnalyticsDailyStat.find({
      profile: profile._id,
      date: { $gte: range.startKey, $lte: range.endKey },
    })
      .sort({ date: 1 })
      .lean(),
    AnalyticsDailyStat.find({
      profile: profile._id,
      date: { $gte: previousRange.startKey, $lte: previousRange.endKey },
    }).lean(),
  ]);
  const daily = fillDailyStats(stats, range);
  const previousDaily = fillDailyStats(previousStats, previousRange);
  const total = (key) =>
    daily.reduce((sum, item) => sum + Number(item[key] || 0), 0);
  const previousTotalVisits = previousDaily.reduce(
    (sum, item) => sum + item.totalVisits,
    0,
  );
  const totalVisits = total("totalVisits");
  const totalClicks = total("totalClicks");
  const change = previousTotalVisits
    ? ((totalVisits - previousTotalVisits) / previousTotalVisits) * 100
    : totalVisits
      ? 100
      : 0;
  const linkCounts = {};
  daily.forEach((stat) =>
    stat.topLinks.forEach((link) => {
      linkCounts[String(link.link)] =
        (linkCounts[String(link.link)] || 0) + link.clicks;
    }),
  );
  const linkIds = Object.keys(linkCounts).filter((id) =>
    mongoose.Types.ObjectId.isValid(id),
  );
  const links = await Link.find({ _id: { $in: linkIds } })
    .select("_id title")
    .lean();
  const linkNames = new Map(
    links.map((link) => [String(link._id), link.title]),
  );
  const productViews = total("totalProductViews");
  const purchases = total("totalPurchases");
  const devices = sumObject(daily, "devices");
  const trafficSources = sumObject(daily, "trafficSources");
  const ctr = totalVisits ? (totalClicks / totalVisits) * 100 : 0;

  res.json({
    period: days,
    startDate: range.startKey,
    endDate: range.endKey,
    overview: {
      totalVisits,
      totalClicks,
      uniqueVisitors: daily.reduce((sum, item) => sum + item.uniqueVisitors, 0),
      ctr,
      change,
    },
    daily,
    trafficSources: percentList(trafficSources),
    devices: percentList(devices).map(({ source, visitors }) => ({
      device: source[0].toUpperCase() + source.slice(1),
      percentage: visitors,
    })),
    topLinks: Object.entries(linkCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([id, clicks]) => ({
        name: linkNames.get(id) || "Deleted link",
        clicks,
      })),
    productMetrics: {
      productViews,
      productClicks: total("totalProductClicks"),
      conversions: purchases,
      conversionRate: productViews
        ? Number(((purchases / productViews) * 100).toFixed(1))
        : 0,
    },
    recentActivity: [
      { title: "Profile visits", value: totalVisits },
      { title: "Link clicks", value: totalClicks },
      { title: "Purchases", value: purchases },
    ],
    performance: {
      title: change >= 0 ? "Growing profile" : "Needs attention",
      growth: Number(change.toFixed(1)),
      score: Math.min(100, Math.round(ctr * 2 + (change > 0 ? 20 : 0))),
      description: "Calculated from the selected period's daily rollups.",
    },
  });
});

module.exports = {
  recordEvent,
  getAnalyticsOverview,
  getDailyAnalytics,
  rollupProfile,
};
