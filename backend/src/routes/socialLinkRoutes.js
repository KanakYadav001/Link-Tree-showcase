const express = require("express");
const { requireAuth } = require("../middleware/auth");
const {
  getSocialLinks,
  createSocialLink,
  updateSocialLink,
  bulkUpdateSocialLink,
  deleteSocialLink,
} = require("../controllers/socialLinkController");

const router = express.Router();

router.use(requireAuth);
router.get("/", getSocialLinks);
router.post("/", createSocialLink);
router.patch("/bulk/reorder", bulkUpdateSocialLink);
router.patch("/:id", updateSocialLink);
router.delete("/:id", deleteSocialLink);

module.exports = router;
