const { Link, Profile } = require("../models");
const mongoose = require("mongoose");
const asyncHandler = require("express-async-handler");
const { imagekit } = require("../service/imageKit.service");
const getLinks = async (req, res) => {
  try {
    const userId = req.user._id;
    const profile = await Profile.findOne({ owner: userId });

    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }

    // Return all links for the creator's dashboard (including hidden ones so creator can edit them)
    const links = await Link.find({ profile: profile._id }).sort({
      order: 1,
      createdAt: 1,
    });

    res.status(200).json(links);
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Error in getting links", error: error.message });
  }
};
const createLink = async (req, res) => {
  try {
    const userId = req.user._id;

    const {
      title,
      url,
      type,
      iconKey,
      thumbnailUrl,
      description,
      isPinned,
      isFeatured,
      isHidden,
      order,
      scheduledStart,
      scheduledEnd,
    } = req.body;
    const profile = await Profile.findOne({ owner: userId });

    if (!profile) {
      return res.status(404).json({ message: "Need Profile to create link" });
    }

    const lastLink = await Link.findOne({ profile: profile._id })
      .sort({ order: -1 })
      .select("order")
      .lean();
    const link = await Link.create({
      profile: profile._id,
      title,
      url,
      type,
      iconKey,
      thumbnailUrl,
      description,
      scheduledStart: scheduledStart ? new Date(scheduledStart) : null,
      scheduledEnd: scheduledEnd ? new Date(scheduledEnd) : null,
      isPinned: Boolean(req.body.isPinned),
      isFeatured: Boolean(req.body.isFeatured),
      isHidden: Boolean(req.body.isHidden),
      order: Number.isInteger(order) ? order : (lastLink?.order ?? -1) + 1,
    });

    res.status(201).json({ message: "Link created successfully", link });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Error in creating link", error: error.message });
  }
};
const updateLink = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid link ID" });
    }

    const profile = await Profile.findOne({ owner: userId });
    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }

    const link = await Link.findOne({ profile: profile._id, _id: id });

    if (!link) {
      return res.status(404).json({ message: "Link not found" });
    }
    const {
      title,
      url,
      type,
      iconKey,
      thumbnailUrl,
      description,
      isPinned,
      isFeatured,
      isHidden,
      order,
      scheduledStart,
      scheduledEnd,
    } = req.body;

    if (title !== undefined) link.title = title;
    if (url !== undefined) link.url = url;
    if (type !== undefined) link.type = type;
    if (iconKey !== undefined) link.iconKey = iconKey;
    if (thumbnailUrl !== undefined) link.thumbnailUrl = thumbnailUrl;
    if (description !== undefined) link.description = description;
    if (isPinned !== undefined) link.isPinned = isPinned;
    if (isFeatured !== undefined) link.isFeatured = isFeatured;
    if (isHidden !== undefined) link.isHidden = isHidden;
    if (order !== undefined) link.order = order;
    if (scheduledStart !== undefined)
      link.scheduledStart = scheduledStart ? new Date(scheduledStart) : null;
    if (scheduledEnd !== undefined)
      link.scheduledEnd = scheduledEnd ? new Date(scheduledEnd) : null;

    await link.save();

    res.status(200).json({ message: "Link updated successfully", link });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Error in updating link", error: error.message });
  }
};

/**
 * Bulk reorder links for the authenticated user's profile.
 * Body format: { links: [{ id: "link_id_1", order: 0 }, { id: "link_id_2", order: 1 }] }
 * or { orderedIds: ["link_id_1", "link_id_2"] }
 */
const reorderLinks = async (req, res) => {
  try {
    const userId = req.user._id;
    const profile = await Profile.findOne({ owner: userId });
    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }

    const { links, orderedIds } = req.body;

    if (Array.isArray(links) && links.length > 0) {
      const bulkOps = links.map((item) => ({
        updateOne: {
          filter: { _id: item.id, profile: profile._id },
          update: { $set: { order: item.order } },
        },
      }));
      await Link.bulkWrite(bulkOps);
    } else if (Array.isArray(orderedIds) && orderedIds.length > 0) {
      const bulkOps = orderedIds.map((id, index) => ({
        updateOne: {
          filter: { _id: id, profile: profile._id },
          update: { $set: { order: index } },
        },
      }));
      await Link.bulkWrite(bulkOps);
    } else {
      return res.status(400).json({
        message:
          "Provide either an array of 'links' with { id, order } or an array of 'orderedIds'",
      });
    }

    const updatedLinks = await Link.find({ profile: profile._id }).sort({
      order: 1,
    });
    res
      .status(200)
      .json({ message: "Links reordered successfully", links: updatedLinks });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Error in reordering links", error: error.message });
  }
};

const deleteLink = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const profile = await Profile.findOne({ owner: userId });
    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }

    const deletedLink = await Link.findOneAndDelete({
      _id: id,
      profile: profile._id,
    });

    if (!deletedLink) {
      return res.status(404).json({ message: "Link not found" });
    }

    res.status(200).json({ message: "Link deleted successfully" });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Error in deleting link", error: error.message });
  }
};

const uploadLinkThumbnail = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const image = req.files?.image;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error("Invalid link ID");
  }
  if (!image || !image.mimetype?.startsWith("image/")) {
    res.status(400);
    throw new Error("Please upload an image file");
  }

  const profile = await Profile.findOne({ owner: req.user._id }).select("_id");
  const link = profile
    ? await Link.findOne({ _id: id, profile: profile._id })
    : null;
  if (!link) {
    res.status(404);
    throw new Error("Link not found");
  }

  const uploadResult = await imagekit.upload({
    file: image.data,
    fileName: image.name,
    folder: "link-thumbnails",
  });

  link.thumbnailUrl = uploadResult.url;
  await link.save();
  res.status(200).json({
    message: "Link thumbnail uploaded successfully",
    imageUrl: uploadResult.url,
    link,
  });
});

module.exports = {
  getLinks,
  createLink,
  updateLink,
  reorderLinks,
  deleteLink,
  uploadLinkThumbnail,
};
