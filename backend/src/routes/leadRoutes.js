const express = require("express");
const { requireAuth } = require("../middleware/auth");
const {
  listLeads,
  updateLeadStatus,
  addLeadNote,
  exportLeads,
} = require("../controllers/leadController");

const router = express.Router();

router.use(requireAuth);
router.get("/export", exportLeads);
router.get("/", listLeads);
router.patch("/:id/status", updateLeadStatus);
router.post("/:id/notes", addLeadNote);

module.exports = router;
