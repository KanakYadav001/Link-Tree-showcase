const express = require("express");
const { requireAdminAuth, requireRole } = require("../middleware/auth");
const { notImplemented } = require("../utils/notImplemented");
const {
  createPlan,
  updatePlan,
  listPlans,
  deletePlan,
  getPlanById,
} = require("../controllers/adminPlanController");
const { adminLogin, adminLogout } = require("../controllers/adminController");

const {
  getPendingThemesQueue,
  approveTheme,
  rejectTheme,
} = require("../controllers/themeController");

const router = express.Router();

router.post("/login", adminLogin);
router.post("/logout", adminLogout);

router.use(requireAdminAuth);

router.get(
  "/users",
  requireRole("super_admin", "support_agent"),
  notImplemented("list Users"),
);
router.patch(
  "/users/:id/suspend",
  requireRole("super_admin"),
  notImplemented("set User.status = suspended + write AuditLog"),
);

router.get(
  "/themes/queue",
  requireRole("super_admin", "theme_manager"),
  getPendingThemesQueue,
);
router.post(
  "/themes/:id/approve",
  requireRole("super_admin", "theme_manager"),
  approveTheme,
);
router.post(
  "/themes/:id/reject",
  requireRole("super_admin", "theme_manager"),
  rejectTheme,
);

//admin plan management routes
router.get("/plans", requireRole("super_admin", "finance_manager"), listPlans);
router.get(
  "/plans/:id",
  requireRole("super_admin", "finance_manager"),
  getPlanById,
);
router.post(
  "/plans",
  requireRole("super_admin", "finance_manager"),
  createPlan,
);
router.patch(
  "/plans/:id",
  requireRole("super_admin", "finance_manager"),
  updatePlan,
);
router.delete(
  "/plans/:id",
  requireRole("super_admin", "finance_manager"),
  deletePlan,
);

router.get(
  "/support-tickets",
  requireRole("super_admin", "support_agent"),
  notImplemented("list SupportTickets"),
);
router.get(
  "/audit-logs",
  requireRole("super_admin"),
  notImplemented("list AuditLogs"),
);

module.exports = router;
