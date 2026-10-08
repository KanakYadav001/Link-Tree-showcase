import { API_BASE_URL } from "@/lib/apiConfig";

/**
 * Centralized API service for Link Tree.
 * Connects frontend to backend endpoints where implemented,
 * with standard error handling, credentials, and fallbacks.
 */

/**
 * Low-level HTTP fetch wrapper with cookie credentials and error normalization.
 */
export async function request(path, options = {}) {
  const isMultipart = options.body instanceof FormData;
  const url = path.startsWith("http")
    ? path
    : `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;

  const headers = {
    ...(isMultipart ? {} : { "Content-Type": "application/json" }),
    ...(options.headers || {}),
  };

  // Cross-origin fallback: attach token from storage for browsers that block third-party cookies
  if (!headers.Authorization && !headers.authorization) {
    const isAdminPath =
      typeof path === "string" &&
      (path.includes("/admin") || path.startsWith("admin"));
    const adminToken =
      typeof sessionStorage !== "undefined"
        ? sessionStorage.getItem("adminToken")
        : null;
    const userToken =
      typeof localStorage !== "undefined"
        ? localStorage.getItem("token")
        : null;

    if (isAdminPath && adminToken) {
      headers.Authorization = `Bearer ${adminToken}`;
      headers["x-admin-token"] = adminToken;
    } else if (userToken) {
      headers.Authorization = `Bearer ${userToken}`;
    }
  }

  const response = await fetch(url, {
    credentials: "include",
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(
      data.message ||
        data.error ||
        `Request failed with status ${response.status}`,
    );
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

// ==========================================
// 1. AUTHENTICATION & SESSION
// ==========================================
export const authApi = {
  signup: (payload) =>
    request("/auth/signup", { method: "POST", body: JSON.stringify(payload) }),
  login: (payload) =>
    request("/auth/login", { method: "POST", body: JSON.stringify(payload) }),
  logout: () => request("/auth/logout", { method: "POST" }),
  sendOtp: (email) =>
    request("/auth/otp/send", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),
  verifyOtp: (payload) =>
    request("/auth/otp/verify", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  forgotPassword: (email) =>
    request("/auth/password/forgot", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),
  resetPassword: (payload) =>
    request("/auth/password/reset", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  getGoogleAuthUrl: () => `${API_BASE_URL}/auth/google`,
};

// ==========================================
// 2. PROFILE MANAGEMENT
// ==========================================
export const profileApi = {
  getProfile: () => request("/profile"),
  updateProfile: (payload) =>
    request("/profile", { method: "PATCH", body: JSON.stringify(payload) }),
  uploadMedia: (kind, file) => {
    const formData = new FormData();
    formData.append("image", file);
    return request(`/profile/media/${kind}`, {
      method: "POST",
      body: formData,
    });
  },
  getQrCode: () => request("/profile/qr"),
  generateQrCode: () => request("/profile/qr", { method: "POST" }),
};

// ==========================================
// 3. LINKS (CRUD + REORDER + THUMBNAIL)
// ==========================================
export const linkApi = {
  getLinks: () => request("/links"),
  createLink: (payload) =>
    request("/links", { method: "POST", body: JSON.stringify(payload) }).then(
      (r) => r.link || r,
    ),
  updateLink: (id, payload) =>
    request(`/links/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }).then((r) => r.link || r),
  deleteLink: (id) => request(`/links/${id}`, { method: "DELETE" }),
  reorderLinks: (orderedIds) =>
    request("/links/reorder", {
      method: "PATCH",
      body: JSON.stringify({ orderedIds }),
    }).then((r) => r.links || r),
  uploadThumbnail: (id, file) => {
    const formData = new FormData();
    formData.append("image", file);
    return request(`/links/${id}/thumbnail`, {
      method: "POST",
      body: formData,
    }).then((r) => r.link || r);
  },
};

// ==========================================
// 4. SOCIAL LINKS
// ==========================================
export const socialLinkApi = {
  getSocialLinks: () =>
    request("/social-links").then((r) => r.socialLinks || []),
  createSocialLink: (payload) =>
    request("/social-links", {
      method: "POST",
      body: JSON.stringify(payload),
    }).then((r) => r.socialLink || r),
  updateSocialLink: (id, payload) =>
    request(`/social-links/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }).then((r) => r.socialLink || r),
  deleteSocialLink: (id) =>
    request(`/social-links/${id}`, { method: "DELETE" }),
  reorderSocialLinks: (orders) =>
    request("/social-links/bulk/reorder", {
      method: "PATCH",
      body: JSON.stringify({ orders }),
    }).then((r) => r.socialLinks || r),
};

// ==========================================
// 5. CONTENT BLOCKS / SECTIONS
// ==========================================
export const contentBlockApi = {
  getContentBlocks: () =>
    request("/content-blocks").then((r) => r.contentBlocks || []),
  createContentBlock: (payload) =>
    request("/content-blocks", {
      method: "POST",
      body: JSON.stringify(payload),
    }).then((r) => r.contentBlock || r),
  updateContentBlock: (id, payload) =>
    request(`/content-blocks/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }).then((r) => r.contentBlock || r),
  deleteContentBlock: (id) =>
    request(`/content-blocks/${id}`, { method: "DELETE" }),
  reorderContentBlocks: (orders) =>
    request("/content-blocks/reorder", {
      method: "PATCH",
      body: JSON.stringify({ orders }),
    }).then((r) => r.contentBlocks || r),
};

// ==========================================
// 6. PRODUCTS (PREMIUM / COMMERCE)
// ==========================================
export const productApi = {
  getProducts: () => request("/products"),
  createProduct: (payload) =>
    request("/products", { method: "POST", body: JSON.stringify(payload) }),
  updateProduct: (id, payload) =>
    request(`/products/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  deleteProduct: (id) => request(`/products/${id}`, { method: "DELETE" }),
  uploadProductImage: (id, file) => {
    const formData = new FormData();
    formData.append("image", file);
    return request(`/products/${id}/upload-image`, {
      method: "POST",
      body: formData,
    });
  },
};

// ==========================================
// 7. ORDERS (SELLER VIEW)
// ==========================================
export const orderApi = {
  getOrders: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/orders${query ? `?${query}` : ""}`).then(
      (r) => r.orders || r,
    );
  },
  getOrderById: (id) => request(`/orders/${id}`),
  updateOrderStatus: (id, status) =>
    request(`/orders/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
};

// ==========================================
// 8. SUBSCRIPTIONS & LEADS
// ==========================================
export const subscriptionApi = {
  getSubscription: () => request("/subscriptions"),
  upgrade: (payload) =>
    request("/subscriptions/upgrade", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  cancel: () => request("/subscriptions/cancel", { method: "POST" }),
};

export const leadApi = {
  getLeads: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/leads${query ? `?${query}` : ""}`);
  },
  updateStatus: (id, status) =>
    request(`/leads/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
  addNote: (id, body) =>
    request(`/leads/${id}/notes`, {
      method: "POST",
      body: JSON.stringify({ body }),
    }),
  exportCsv: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    const response = await fetch(
      `${API_BASE_URL}/leads/export${query ? `?${query}` : ""}`,
      { credentials: "include" },
    );
    if (!response.ok) throw new Error("Unable to export leads");
    return response.blob();
  },
};

// ==========================================
// 9. THEMES (BROWSER + DESIGNER)
// ==========================================
export const themeApi = {
  getPublishedThemes: () => request("/themes").then((r) => r.themes || []),
  getMyThemes: () => request("/themes/mine").then((r) => r.themes || []),
  createThemeDraft: (payload) =>
    request("/themes/mine", {
      method: "POST",
      body: JSON.stringify(payload),
    }).then((r) => r.theme || r),
  updateThemeDraft: (id, payload) =>
    request(`/themes/mine/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }).then((r) => r.theme || r),
  submitTheme: (id) =>
    request(`/themes/mine/${id}/submit`, { method: "POST" }).then(
      (r) => r.theme || r,
    ),
};

// ==========================================
// 10. PUBLIC PROFILE & STOREFRONT
// ==========================================
export const publicApi = {
  getProfileBySlug: (slug) => request(`/public/profiles/${slug}`),
  getProductsBySlug: (slug) =>
    request(`/public/profiles/${slug}/products`).then((r) => r.products || []),
  createLead: (slug, payload) =>
    request(`/public/profiles/${slug}/leads`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  recordLinkClick: (linkId) =>
    request(`/public/links/${linkId}/click`, { method: "POST" }),
  recordAnalyticsEvent: (payload) =>
    request("/analytics/events", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};

// ==========================================
// 11. ANALYTICS
// ==========================================
export const analyticsApi = {
  getOverview: (period = "30 Days") =>
    request(`/analytics?period=${encodeURIComponent(period)}`),
  getDaily: (period = "30 Days") =>
    request(`/analytics/daily?period=${encodeURIComponent(period)}`),
};

// ==========================================
// 12. CAMPAIGNS
// ==========================================
export const campaignApi = {
  getCampaigns: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/campaigns${query ? `?${query}` : ""}`).then(
      (r) => r.campaigns || r,
    );
  },
  createCampaign: (payload) =>
    request("/campaigns", {
      method: "POST",
      body: JSON.stringify(payload),
    }).then((r) => r.campaign || r),
  updateCampaign: (id, payload) =>
    request(`/campaigns/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }).then((r) => r.campaign || r),
  archiveCampaign: (id) => request(`/campaigns/${id}`, { method: "DELETE" }),
};

// ==========================================
// 13. DOMAINS
// ==========================================
export const domainApi = {
  getDomain: () => request("/domains").then((r) => r.domain || r),
  connectDomain: (domain) =>
    request("/domains", {
      method: "POST",
      body: JSON.stringify({ domain }),
    }),
  verifyDomain: (id) => request(`/domains/${id}/verify`, { method: "POST" }),
  removeDomain: (id) => request(`/domains/${id}`, { method: "DELETE" }),
};

// ==========================================
// 14. CHECKOUT
// ==========================================
export const checkoutApi = {
  createOrder: (payload) =>
    request("/checkout", { method: "POST", body: JSON.stringify(payload) }),
};

// ==========================================
// 15. SUPER ADMIN OPERATIONS
// ==========================================
export const adminApi = {
  login: (payload) =>
    request("/admin/login", { method: "POST", body: JSON.stringify(payload) }),
  logout: () => request("/admin/logout", { method: "POST" }),
  getUsers: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/admin/users${query ? `?${query}` : ""}`);
  },
  suspendUser: (id, isSuspended = true, reason = "") =>
    request(`/admin/users/${id}/suspend`, {
      method: "PATCH",
      body: JSON.stringify({ isSuspended, reason }),
    }),
  getPendingThemesQueue: () =>
    request("/admin/themes/queue").then((r) => r.themes || []),
  approveTheme: (id, payload = {}) =>
    request(`/admin/themes/${id}/approve`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  rejectTheme: (id, notes) =>
    request(`/admin/themes/${id}/reject`, {
      method: "POST",
      body: JSON.stringify({ notes }),
    }),
  getPlans: () => request("/admin/plans").then((r) => r.plans || r || []),
  getPlanById: (id) => request(`/admin/plans/${id}`),
  createPlan: (payload) =>
    request("/admin/plans", {
      method: "POST",
      body: JSON.stringify(payload),
    }).then((r) => r.plan || r),
  updatePlan: (id, payload) =>
    request(`/admin/plans/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }).then((r) => r.plan || r),
  deletePlan: (id) => request(`/admin/plans/${id}`, { method: "DELETE" }),
  getSupportTickets: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/admin/support-tickets${query ? `?${query}` : ""}`);
  },
  updateSupportTicket: (id, payload) =>
    request(`/admin/support-tickets/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }).then((r) => r.ticket || r),
  addSupportMessage: (id, message) =>
    request(`/admin/support-tickets/${id}/messages`, {
      method: "POST",
      body: JSON.stringify({ message }),
    }),
  getAuditLogs: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/admin/audit-logs${query ? `?${query}` : ""}`);
  },
  getPlatformSummary: () => request("/admin/reports/summary"),
};

// Export all in unified default object
const api = {
  auth: authApi,
  profile: profileApi,
  links: linkApi,
  socialLinks: socialLinkApi,
  contentBlocks: contentBlockApi,
  products: productApi,
  orders: orderApi,
  subscriptions: subscriptionApi,
  leads: leadApi,
  campaigns: campaignApi,
  domains: domainApi,
  themes: themeApi,
  public: publicApi,
  checkout: checkoutApi,
  admin: adminApi,
};

export default api;
