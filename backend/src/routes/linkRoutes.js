const express = require("express");
const fileUpload = require("express-fileupload");
const { requireAuth } = require("../middleware/auth");
const {
  getLinks,
  createLink,
  updateLink,
  deleteLink,
  reorderLinks,
  uploadLinkThumbnail,
} = require("../controllers/LinkController");
const router = express.Router();

router.use(requireAuth);
router.get("/", getLinks);
router.post("/", createLink);
router.patch("/reorder", reorderLinks);
router.post(
  "/:id/thumbnail",
  fileUpload({ limits: { fileSize: 10 * 1024 * 1024 } }),
  uploadLinkThumbnail,
);
router.patch("/:id", updateLink);
router.delete("/:id", deleteLink);

module.exports = router;
