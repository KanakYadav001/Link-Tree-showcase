const express = require("express");
const { requireAuth, requireTier } = require("../middleware/auth");
const {
  listCampaigns,
  createCampaign,
  updateCampaign,
  archiveCampaign,
} = require("../controllers/campaignController");

const router = express.Router();

router.use(requireAuth, requireTier("premium", "business", "enterprise"));
router.get("/", listCampaigns);
router.post("/", createCampaign);
router.patch("/:id", updateCampaign);
router.delete("/:id", archiveCampaign);

module.exports = router;
