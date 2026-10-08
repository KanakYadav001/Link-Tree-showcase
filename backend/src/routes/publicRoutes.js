const express = require("express");
const { getProfileBySlug , getProfileProductsBySlug, createProfileLeadBySlug, recordLinkClickEvent } = require("../controllers/publicController");
const ratelimit = require("../middleware/rateLimiter");

const router = express.Router();
// router.use(ratelimit);

router.get("/profiles/:slug", getProfileBySlug);
router.get("/profile/:slug", getProfileBySlug);
router.get("/profiles/:slug/products", getProfileProductsBySlug);
router.get("/profile/:slug/products", getProfileProductsBySlug);
router.post("/profiles/:slug/leads", createProfileLeadBySlug);
router.post("/profile/:slug/leads", createProfileLeadBySlug);
router.post("/links/:id/click", recordLinkClickEvent);



module.exports = router;
