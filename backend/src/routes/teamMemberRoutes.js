const express = require("express");
const { requireAuth, requireTier } = require("../middleware/auth");
const {
  listTeamMembers,
  inviteTeamMember,
  acceptTeamInvitation,
  updateTeamMember,
  removeTeamMember,
} = require("../controllers/teamMemberController");

const router = express.Router();

router.use(requireAuth);
router.get("/", requireTier("business", "enterprise"), listTeamMembers);
router.post("/invite", requireTier("business", "enterprise"), inviteTeamMember);
router.post("/accept", acceptTeamInvitation);
router.patch("/:id", requireTier("business", "enterprise"), updateTeamMember);
router.delete("/:id", requireTier("business", "enterprise"), removeTeamMember);

module.exports = router;
