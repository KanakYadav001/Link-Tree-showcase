const { Profile, SocialLink } = require("../models");
const mongoose = require("mongoose");

//get social links

const getSocialLinks = async (req, res) => {
  try {
    const userId = req.user._id;
    const profile = await Profile.findOne({ owner: userId });

    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }

    const socialLinks = await SocialLink.find({ profile: profile._id })
      .sort({ order: 1 })
      .lean();

    res.status(200).json({ socialLinks });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Error in getting social links", error: error.message });
  }
};

const createSocialLink = async (req, res) => {
  try {
    const userId = req.user._id;
    const profile = await Profile.findOne({ owner: userId });

    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }

    const { platform, handleOrUrl, isHighlighted, isVisible } = req.body;

    if (!platform || !handleOrUrl) {
      return res
        .status(400)
        .json({ message: "platform and handleOrUrl are required" });
    }

    const socialLink = await SocialLink.create({
      profile: profile._id,
      platform,
      handleOrUrl,
      isHighlighted: isHighlighted || false,
      isVisible: isVisible !== false,
      connectedAt: new Date(),
    });

    res
      .status(201)
      .json({ message: "Social link created successfully", socialLink });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Error in creating social link", error: error.message });
  }
};

const updateSocialLink = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid social link ID" });
    }

    const userId = req.user._id;
    const profile = await Profile.findOne({ owner: userId });

    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }

    const socialLink = await SocialLink.findOne({
      profile: profile._id,
      _id: id,
    });

    if (!socialLink) {
      return res.status(404).json({ message: "Social link not found" });
    }

    const { platform, handleOrUrl, isHighlighted, isVisible } = req.body;

    if (platform && typeof platform !== "string") {
      return res.status(400).json({ message: "Platform must be a string" });
    }

    if (handleOrUrl && typeof handleOrUrl !== "string") {
      return res
        .status(400)
        .json({ message: "Handle or URL must be a string" });
    }

    if (isHighlighted !== undefined && typeof isHighlighted !== "boolean") {
      return res
        .status(400)
        .json({ message: "isHighlighted must be a boolean" });
    }
    if (isVisible !== undefined && typeof isVisible !== "boolean") {
      return res.status(400).json({ message: "isVisible must be a boolean" });
    }

    if (platform) socialLink.platform = platform;
    if (handleOrUrl) socialLink.handleOrUrl = handleOrUrl;
    if (typeof isHighlighted === "boolean")
      socialLink.isHighlighted = isHighlighted;
    if (typeof isVisible === "boolean") socialLink.isVisible = isVisible;

    await socialLink.save();

    res.status(200).json({
      message: "Social link updated successfully",
      socialLink: socialLink,
    });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Error in updating social link", error: error.message });
  }
};

const deleteSocialLink = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid social link ID" });
    }

    const userId = req.user._id;
    const profile = await Profile.findOne({ owner: userId });

    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }

    const socialLink = await SocialLink.findOne({
      profile: profile._id,
      _id: id,
    });

    if (!socialLink) {
      return res.status(404).json({ message: "Social link not found" });
    }

    await SocialLink.findByIdAndDelete(id);

    res.status(200).json({ message: "Social link deleted successfully" });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Error in deleting social link", error: error.message });
  }
};

const bulkUpdateSocialLink = async (req, res) => {
  try {
    const userId = req.user._id;

    const profile = await Profile.findOne({ owner: userId });

    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }

    const { socialLinks } = req.body;

    if (!Array.isArray(socialLinks)) {
      return res.status(400).json({ message: "socialLinks must be an array" });
    }

    const bulkOperations = socialLinks.map((link) => {
      console.log("Processing link:", link); // Debugging line

      if (!link.id || typeof link.order !== "number") {
        throw new Error("Each link must have an id and a numeric order");
      }

      if (!mongoose.Types.ObjectId.isValid(link.id)) {
        throw new Error(`Invalid social link ID: ${link.id}`);
      }

      return {
        updateOne: {
          filter: { _id: link.id, profile: profile._id },
          update: { $set: { order: link.order } },
        },
      };
    });

    await SocialLink.bulkWrite(bulkOperations);

    res.status(200).json({ message: "Social links reordered successfully" });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({
        message: "Error in bulk updating social links",
        error: error.message,
      });
  }
};

module.exports = {
  getSocialLinks,
  createSocialLink,
  updateSocialLink,
  deleteSocialLink,
  bulkUpdateSocialLink,
};
