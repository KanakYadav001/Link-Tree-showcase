const mongoose = require("mongoose");
const { ContentBlock, Profile } = require("../models");

const Allowed_ContentBlock_Types = [
  "about",
  "featured_links",
  "social",
  "product",
  "contact_form",
  "gallery",
  "video",
  "testimonial",
  "event",
  "booking",
];

const getContentBlock = async (req, res) => {
  try {
    const userId = req.user._id;
    const profile = await Profile.findOne({ owner: userId });

    if (!profile) {
      return res.status(404).json({ error: "Profile not found" });
    }

    const contentBlocks = await ContentBlock.find({
      profile: profile._id,
    }).sort({ order: 1 });

    res
      .status(200)
      .json({
        message: "Content blocks retrieved successfully",
        contentBlocks,
      });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
};

const createContentBlock = async (req, res) => {
  try {
    const userId = req.user._id;

    const profile = await Profile.findOne({ owner: userId });

    if (!profile) {
      return res
        .status(404)
        .json({ error: "Profile is needed to create a content block" });
    }

    const { type, isVisible, config } = req.body;

    if (!type) {
      return res.status(400).json({ error: "Content block type is required" });
    }

    if (!Allowed_ContentBlock_Types.includes(type)) {
      return res.status(400).json({ error: "Invalid content block type" });
    }
      const lastBlock = await ContentBlock.findOne({ profile: profile._id }).sort({ order: -1 });
    
    
    const nextOrder = lastBlock ? lastBlock.order + 1 : 0;

    const newContentBlock = new ContentBlock({
      profile: profile._id,
      type,
      isVisible,
      order: nextOrder,
      config: config || {},
    });

    await newContentBlock.save();

    res
      .status(201)
      .json({
        message: "Content block created successfully",
        contentBlock: newContentBlock,
      });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
};

const updateContentBlock = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid content block ID" });
    }

    const profile = await Profile.findOne({ owner: userId });

    if (!profile) {
      return res.status(404).json({ error: "Profile not found" });
    }

    const { type, isVisible, config } = req.body;

    if (type && !Allowed_ContentBlock_Types.includes(type)) {
      return res.status(400).json({ error: "Invalid content block type" });
    }

    const contentBlock = await ContentBlock.findOne({
      _id: id,
      profile: profile._id,
    });

    if (!contentBlock) {
      return res.status(404).json({ error: "Content block not found" });
    }

    if (type) contentBlock.type = type;
    if (isVisible !== undefined) contentBlock.isVisible = isVisible;
    if (config) contentBlock.config = config;

    await contentBlock.save();

    res
      .status(200)
      .json({ message: "Content block updated successfully", contentBlock });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
};

const bulkUpdateContentBlock = async (req, res) => {
  try {
    const userId = req.user._id;
    const profile = await Profile.findOne({ owner: userId });

    if (!profile) {
      return res.status(404).json({ error: "Profile not found" });
    }
    // Expecting an array of content blocks with their new order
    const { newContentBlocks } = req.body;

    if (!Array.isArray(newContentBlocks)) {
      return res
        .status(400)
        .json({ error: "ContentBlocks should be an array" });
    }

    for (const block of newContentBlocks) {
      const { id, order } = block;
      if (!mongoose.Types.ObjectId.isValid(id) || typeof order !== "number") {
        return res.status(400).json({ error: "Each content block must have a valid ID and a numeric order" });
      }
    }

    const bulkOps = newContentBlocks.map((block) => ({
      updateOne: {
        filter: { _id: block.id, profile: profile._id },
        update: { order: block.order },
      },
    }));
    await ContentBlock.bulkWrite(bulkOps);

    res.status(200).json({ message: "Content blocks reordered successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
};

const deleteContentBlock = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid content block ID" });
    }

    const profile = await Profile.findOne({ owner: userId });

    if (!profile) {
      return res.status(404).json({ error: "Profile not found" });
    }

    const contentBlock = await ContentBlock.findOne({
      _id: id,
      profile: profile._id,
    });

    if (!contentBlock) {
      return res.status(404).json({ error: "Content block not found" });
    }

    await contentBlock.deleteOne();

    res.status(200).json({ message: "Content block deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
};

module.exports = {
  getContentBlock,
  createContentBlock,
  updateContentBlock,
  bulkUpdateContentBlock,
  deleteContentBlock,
};
