const express = require("express");
const fileUpload = require("express-fileupload");
const { requireAuth } = require("../middleware/auth");
const {
  getProfile,
  updateProfile,
  uploadProfileMedia,
  generateQRCode,
  getQRCode,
} = require("../controllers/profileController");

const router = express.Router();

router.use(requireAuth);

router.get("/", getProfile);
router.patch("/", updateProfile);
router.post(
  "/media/:kind",
  fileUpload({ limits: { fileSize: 10 * 1024 * 1024 } }),
  uploadProfileMedia,
);
router.post("/qr", generateQRCode);
router.get("/qr", getQRCode);

module.exports = router;
