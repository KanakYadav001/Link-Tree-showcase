const express = require("express");
const { requireAuth, requireTier } = require("../middleware/auth");
const {
  getDomain,
  connectDomain,
  verifyDomain,
  removeDomain,
} = require("../controllers/domainController");

const router = express.Router();

router.use(requireAuth, requireTier("premium", "business", "enterprise"));
router.get("/", getDomain);
router.post("/", connectDomain);
router.post("/:id/verify", verifyDomain);
router.delete("/:id", removeDomain);

module.exports = router;
