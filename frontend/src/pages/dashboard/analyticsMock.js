const PERIODS = ["Today", "7 Days", "30 Days", "90 Days"];

const PERIOD_CONFIG = {
  Today: {
    overview: {
      totalVisits: 642,
      totalClicks: 184,
      uniqueVisitors: 518,
      ctr: 28.7,
      change: 4.3,
    },
    daily: [
      {
        date: "2026-10-01",
        totalVisits: 68,
        uniqueVisitors: 54,
        totalClicks: 21,
      },
      {
        date: "2026-10-02",
        totalVisits: 75,
        uniqueVisitors: 61,
        totalClicks: 24,
      },
      {
        date: "2026-10-03",
        totalVisits: 82,
        uniqueVisitors: 65,
        totalClicks: 25,
      },
      {
        date: "2026-10-04",
        totalVisits: 77,
        uniqueVisitors: 62,
        totalClicks: 23,
      },
      {
        date: "2026-10-05",
        totalVisits: 101,
        uniqueVisitors: 82,
        totalClicks: 29,
      },
      {
        date: "2026-10-06",
        totalVisits: 94,
        uniqueVisitors: 76,
        totalClicks: 27,
      },
      {
        date: "2026-10-07",
        totalVisits: 145,
        uniqueVisitors: 118,
        totalClicks: 35,
      },
    ],
    trafficSources: [
      { source: "Instagram", visitors: 48 },
      { source: "Google Search", visitors: 20 },
      { source: "Direct", visitors: 19 },
      { source: "YouTube", visitors: 13 },
    ],
    devices: [
      { device: "Mobile", percentage: 74 },
      { device: "Desktop", percentage: 20 },
      { device: "Tablet", percentage: 6 },
    ],
    topLinks: [
      { name: "Portfolio Website", clicks: 182 },
      { name: "Instagram Profile", clicks: 146 },
      { name: "Resume", clicks: 92 },
      { name: "YouTube Channel", clicks: 54 },
    ],
    recentActivity: [
      { title: "Today's Visits", value: "+420" },
      { title: "Today's Clicks", value: "+118" },
      { title: "New Visitors", value: "+74" },
    ],
    productMetrics: {
      productViews: 86,
      productClicks: 31,
      conversions: 7,
      conversionRate: 8.1,
    },
    performance: {
      title: "Excellent Growth",
      growth: 4.3,
      score: 89,
      description:
        "Your profile performed exceptionally well today with higher engagement and CTR compared to yesterday.",
    },
  },
  "7 Days": {
    overview: {
      totalVisits: 4582,
      totalClicks: 1284,
      uniqueVisitors: 3942,
      ctr: 28.9,
      change: 8.2,
    },
    daily: [
      {
        date: "2026-09-25",
        totalVisits: 412,
        uniqueVisitors: 351,
        totalClicks: 108,
      },
      {
        date: "2026-09-26",
        totalVisits: 498,
        uniqueVisitors: 426,
        totalClicks: 129,
      },
      {
        date: "2026-09-27",
        totalVisits: 536,
        uniqueVisitors: 461,
        totalClicks: 145,
      },
      {
        date: "2026-09-28",
        totalVisits: 604,
        uniqueVisitors: 518,
        totalClicks: 164,
      },
      {
        date: "2026-09-29",
        totalVisits: 697,
        uniqueVisitors: 603,
        totalClicks: 191,
      },
      {
        date: "2026-09-30",
        totalVisits: 811,
        uniqueVisitors: 692,
        totalClicks: 224,
      },
      {
        date: "2026-10-01",
        totalVisits: 1024,
        uniqueVisitors: 891,
        totalClicks: 323,
      },
    ],
    trafficSources: [
      { source: "Instagram", visitors: 46 },
      { source: "Google Search", visitors: 23 },
      { source: "Direct", visitors: 18 },
      { source: "YouTube", visitors: 13 },
    ],
    devices: [
      { device: "Mobile", percentage: 70 },
      { device: "Desktop", percentage: 23 },
      { device: "Tablet", percentage: 7 },
    ],
    topLinks: [
      { name: "Portfolio Website", clicks: 1248 },
      { name: "Instagram Profile", clicks: 987 },
      { name: "Resume", clicks: 642 },
      { name: "YouTube Channel", clicks: 411 },
    ],
    recentActivity: [
      { title: "Weekly Visits", value: "+2,310" },
      { title: "Weekly Clicks", value: "+684" },
      { title: "New Visitors", value: "+411" },
    ],
    productMetrics: {
      productViews: 624,
      productClicks: 218,
      conversions: 48,
      conversionRate: 7.7,
    },
    performance: {
      title: "Steady Growth",
      growth: 8.2,
      score: 91,
      description:
        "Your profile maintained consistent growth throughout the week with increasing visitor engagement.",
    },
  },
  "30 Days": {
    overview: {
      totalVisits: 18420,
      totalClicks: 5386,
      uniqueVisitors: 11904,
      ctr: 29.2,
      change: 12.4,
    },
    daily: [
      {
        date: "2026-09-25",
        totalVisits: 1580,
        uniqueVisitors: 1010,
        totalClicks: 430,
      },
      {
        date: "2026-09-26",
        totalVisits: 1910,
        uniqueVisitors: 1198,
        totalClicks: 521,
      },
      {
        date: "2026-09-27",
        totalVisits: 2080,
        uniqueVisitors: 1334,
        totalClicks: 584,
      },
      {
        date: "2026-09-28",
        totalVisits: 2460,
        uniqueVisitors: 1572,
        totalClicks: 691,
      },
      {
        date: "2026-09-29",
        totalVisits: 2910,
        uniqueVisitors: 1942,
        totalClicks: 812,
      },
      {
        date: "2026-09-30",
        totalVisits: 3420,
        uniqueVisitors: 2271,
        totalClicks: 1004,
      },
      {
        date: "2026-10-01",
        totalVisits: 4060,
        uniqueVisitors: 2577,
        totalClicks: 1344,
      },
    ],
    trafficSources: [
      { source: "Instagram", visitors: 45 },
      { source: "Google Search", visitors: 25 },
      { source: "Direct", visitors: 18 },
      { source: "YouTube", visitors: 12 },
    ],
    devices: [
      { device: "Mobile", percentage: 68 },
      { device: "Desktop", percentage: 24 },
      { device: "Tablet", percentage: 8 },
    ],
    topLinks: [
      { name: "Portfolio Website", clicks: 3456 },
      { name: "YouTube Channel", clicks: 2345 },
      { name: "Instagram Profile", clicks: 2185 },
      { name: "Resume", clicks: 842 },
    ],
    recentActivity: [
      { title: "Monthly Visits", value: "+18,420" },
      { title: "Monthly Clicks", value: "+5,386" },
      { title: "New Visitors", value: "+3,182" },
    ],
    productMetrics: {
      productViews: 2480,
      productClicks: 862,
      conversions: 196,
      conversionRate: 7.9,
    },
    performance: {
      title: "Outstanding Performance",
      growth: 12.4,
      score: 95,
      description:
        "Your profile has shown excellent monthly growth with higher reach, clicks and visitor retention.",
    },
  },
  "90 Days": {
    overview: {
      totalVisits: 54116,
      totalClicks: 15892,
      uniqueVisitors: 35661,
      ctr: 29.4,
      change: 18.4,
    },
    daily: [
      {
        date: "2026-09-25",
        totalVisits: 5100,
        uniqueVisitors: 3210,
        totalClicks: 1430,
      },
      {
        date: "2026-09-26",
        totalVisits: 6250,
        uniqueVisitors: 4078,
        totalClicks: 1810,
      },
      {
        date: "2026-09-27",
        totalVisits: 7140,
        uniqueVisitors: 4689,
        totalClicks: 2164,
      },
      {
        date: "2026-09-28",
        totalVisits: 8220,
        uniqueVisitors: 5521,
        totalClicks: 2541,
      },
      {
        date: "2026-09-29",
        totalVisits: 9560,
        uniqueVisitors: 6330,
        totalClicks: 2837,
      },
      {
        date: "2026-09-30",
        totalVisits: 11124,
        uniqueVisitors: 7340,
        totalClicks: 3220,
      },
      {
        date: "2026-10-01",
        totalVisits: 11722,
        uniqueVisitors: 8493,
        totalClicks: 3890,
      },
    ],
    trafficSources: [
      { source: "Instagram", visitors: 44 },
      { source: "Google Search", visitors: 27 },
      { source: "Direct", visitors: 17 },
      { source: "YouTube", visitors: 12 },
    ],
    devices: [
      { device: "Mobile", percentage: 66 },
      { device: "Desktop", percentage: 26 },
      { device: "Tablet", percentage: 8 },
    ],
    topLinks: [
      { name: "Instagram Profile", clicks: 4018 },
      { name: "Portfolio Website", clicks: 3444 },
      { name: "YouTube Channel", clicks: 3176 },
      { name: "Resume", clicks: 1187 },
    ],
    recentActivity: [
      { title: "Quarterly Visits", value: "+54,116" },
      { title: "Quarterly Clicks", value: "+15,892" },
      { title: "New Visitors", value: "+9,864" },
    ],
    productMetrics: {
      productViews: 7280,
      productClicks: 2510,
      conversions: 604,
      conversionRate: 8.3,
    },
    performance: {
      title: "Exceptional Performance",
      growth: 18.4,
      score: 98,
      description:
        "Your profile has experienced exceptional long-term growth with strong audience engagement across all channels.",
    },
  },
};

export function getMockAnalytics(period) {
  return PERIOD_CONFIG[period];
}

export function normalizeAnalyticsResponse(overviewResponse, dailyResponse) {
  const overview = overviewResponse?.overview || overviewResponse || {};
  const daily = Array.isArray(dailyResponse)
    ? dailyResponse
    : dailyResponse?.stats || [];
  const totalVisits = overview.totalVisits || 0;
  const totalClicks = overview.totalClicks || 0;

  return {
    overview: {
      totalVisits,
      totalClicks,
      uniqueVisitors: overview.uniqueVisitors || 0,
      ctr:
        overview.ctr ?? (totalVisits ? (totalClicks / totalVisits) * 100 : 0),
      change: overview.change || 0,
    },
    daily: daily.map((stat) => ({
      date: stat.date,
      totalVisits: stat.totalVisits || 0,
      uniqueVisitors: stat.uniqueVisitors || 0,
      totalClicks: stat.totalClicks || 0,
    })),
    trafficSources: Object.entries(overview.trafficSources || {}).map(
      ([source, visitors]) => ({ source, visitors }),
    ),
    topLinks: (overview.topLinks || []).map((link) => ({
      name: link.name || link.title || "Untitled link",
      clicks: link.clicks || 0,
    })),
    devices: overview.devices || [],
    productMetrics: overview.productMetrics || {
      productViews: 0,
      productClicks: 0,
      conversions: 0,
      conversionRate: 0,
    },
    recentActivity: [],
    performance: {
      title: "Performance summary",
      growth: overview.change || 0,
      score: 0,
      description: "Your latest analytics rollup is ready.",
    },
  };
}

export { PERIODS };
