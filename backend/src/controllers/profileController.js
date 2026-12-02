const { Profile } = require("../models");
const asyncHandler = require("express-async-handler");
const QRCode = require("qrcode");
const { imagekit } = require("../service/imageKit.service");

const getProfile = async (req, res) => {
  try {
    const userId = req.user._id;
    const ProfileData = await Profile.findOne({ owner: userId })
      .populate("owner", "email username fullName")
      .populate("appliedTheme");
    if (!ProfileData) {
      return res.status(404).json({ message: "Profile not found" });
    }

    res
      .status(200)
      .json({ message: "Profile fetched successfully", profile: ProfileData });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Error in getting profile", error: error.message });
  }
};
const updateProfile = async (req, res) => {
  try {
    const userId = req.user._id;
    const profile = await Profile.findOne({ owner: userId });
    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }

    const {
      displayName,
      bio,
      slug,
      media,
      contact,
      ctaButtons,
      appliedTheme,
      themeOverrides,
      status,
    } = req.body;

    if (slug && slug !== profile.slug) {
      const slugExists = await Profile.findOne({ slug });
      if (slugExists) {
        return res
          .status(400)
          .json({ message: "Slug/Username already exists" });
      }

      profile.slug = slug.toLowerCase().trim();
    }

    if (displayName !== undefined) profile.displayName = displayName;
    if (bio !== undefined) profile.bio = bio;

    if (media) {
      for (const [key, value] of Object.entries(media)) {
        if (value !== undefined) {
          profile.media[key] = value;
        }
      }
    }
    if (contact) profile.contact = { ...profile.contact, ...contact };
    if (ctaButtons) profile.ctaButtons = ctaButtons;
    if (appliedTheme) profile.appliedTheme = appliedTheme;
    if (themeOverrides)
      profile.themeOverrides = { ...profile.themeOverrides, ...themeOverrides };

    if (status) {
      profile.status = status;
      if (status === "published" && !profile.publishedAt) {
        profile.publishedAt = new Date();
      }
    }

    await profile.save();
    res.status(200).json({ message: "Profile updated successfully", profile });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Error in updating profile", error: error.message });
  }
};
const generateQRCode = async (req, res) => {
  try {
    const userId = req.user._id;
    if (!userId) {
      return res.status(400).json({ message: "User ID is required" });
    }

    const profile = await Profile.findOne({ owner: userId });

    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }
    // 2. Build target public profile URL
    let clientOrigin = process.env.CLIENT_ORIGIN || "https://link-tree-showcase.vercel.app";
    if (!clientOrigin || clientOrigin.includes('localhost')) {
      clientOrigin = 'https://link-tree-showcase.vercel.app';
    }
    const publicProfileUrl = `${clientOrigin}/${profile.slug}`;
    // 3. Generate QR Code image buffer (PNG)
    const qrBuffer = await QRCode.toBuffer(publicProfileUrl, {
      width: 400,
      margin: 2,
      color: { dark: "#000000", light: "#ffffff" },
    });
    // 4. Upload QR Code image buffer to ImageKit
    const uploadResponse = await imagekit.upload({
      file: qrBuffer, // Buffer
      fileName: `qr_${profile.slug}_${Date.now()}.png`,
      folder: "/qr_codes",
    });
    // 5. Update profile qrCode subdocument
    profile.qrCode = {
      imageUrl: uploadResponse.url,
      generatedAt: new Date(),
      downloadCount: profile.qrCode?.downloadCount || 0,
    };
    await profile.save();
    res.status(200).json({
      message: "QR Code generated successfully",
      qrCode: profile.qrCode,
    });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Error in generating QR code", error: error.message });
  }
};
const getQRCode = async (req, res) => {
  try {
    const userId = req.user._id;
    const profile = await Profile.findOne({ owner: userId }).select(
      "qrCode slug displayName",
    );
    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }
    res.status(200).json({
      message: "QR code retrieved successfully",
      qrCode: profile.qrCode,
      slug: profile.slug,
    });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Error in getting QR code", error: error.message });
  }
};

const uploadProfileMedia = asyncHandler(async (req, res) => {
  const { kind } = req.params;
  const mediaField =
    kind === "avatar"
      ? "profilePhotoUrl"
      : kind === "cover"
        ? "coverImageUrl"
        : null;
  const image = req.files?.image;

  if (!mediaField) {
    res.status(400);
    throw new Error("Media kind must be avatar or cover");
  }
  if (!image || !image.mimetype?.startsWith("image/")) {
    res.status(400);
    throw new Error("Please upload an image file");
  }

  const profile = await Profile.findOne({ owner: req.user._id });
  if (!profile) {
    res.status(404);
    throw new Error("Profile not found");
  }

  const uploadResult = await imagekit.upload({
    file: image.data,
    fileName: image.name,
    folder: "profile-media",
  });

  profile.media[mediaField] = uploadResult.url;
  await profile.save();

  res.status(200).json({
    message: `${kind} image uploaded successfully`,
    imageUrl: uploadResult.url,
    profile,
  });
});

module.exports = {
  getProfile,
  updateProfile,
  uploadProfileMedia,
  generateQRCode,
  getQRCode,
};
