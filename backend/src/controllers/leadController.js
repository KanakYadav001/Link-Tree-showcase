const asyncHandler = require("express-async-handler");
const mongoose = require("mongoose");
const { Lead } = require("../models");

const LEAD_STATUSES = ["new", "contacted", "converted", "archived"];
const LEAD_SOURCES = ["contact_form", "booking_form", "whatsapp_cta"];

function buildLeadFilter(userId, query = {}) {
  const filter = { owner: userId };
  const search = String(query.search || query.q || "").trim();
  const status = String(query.status || "").trim();
  const source = String(query.source || "").trim();

  if (search) {
    const expression = new RegExp(
      search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i",
    );
    filter.$or = [
      { name: expression },
      { email: expression },
      { phone: expression },
      { message: expression },
    ];
  }
  if (status && status !== "all" && LEAD_STATUSES.includes(status))
    filter.status = status;
  if (source && source !== "all" && LEAD_SOURCES.includes(source))
    filter.source = source;
  return filter;
}

function pageParams(query = {}) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(
    100,
    Math.max(1, Number.parseInt(query.limit, 10) || 25),
  );
  return { page, limit, skip: (page - 1) * limit };
}

const listLeads = asyncHandler(async (req, res) => {
  await Lead.updateMany(
    { owner: req.user._id, status: "closed" },
    { $set: { status: "archived" } },
  );
  const filter = buildLeadFilter(req.user._id, req.query);
  const { page, limit, skip } = pageParams(req.query);
  const [leads, total] = await Promise.all([
    Lead.find(filter)
      .populate("notes.author", "fullName username")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Lead.countDocuments(filter),
  ]);

  res.json({
    leads,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    filters: { statuses: LEAD_STATUSES, sources: LEAD_SOURCES },
  });
});

const updateLeadStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body || {};
  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error("Invalid lead ID");
  }
  if (!LEAD_STATUSES.includes(status)) {
    res.status(400);
    throw new Error(`status must be one of: ${LEAD_STATUSES.join(", ")}`);
  }

  const lead = await Lead.findOneAndUpdate(
    { _id: id, owner: req.user._id },
    { $set: { status } },
    { new: true, runValidators: true },
  ).populate("notes.author", "fullName username");
  if (!lead) {
    res.status(404);
    throw new Error("Lead not found");
  }
  res.json({ message: "Lead status updated successfully", lead });
});

const addLeadNote = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const body = String(req.body?.body || "").trim();
  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error("Invalid lead ID");
  }
  if (!body || body.length > 2000) {
    res.status(400);
    throw new Error(
      "Note body is required and must be 2000 characters or fewer",
    );
  }

  const lead = await Lead.findOne({ _id: id, owner: req.user._id });
  if (!lead) {
    res.status(404);
    throw new Error("Lead not found");
  }
  lead.notes.push({ author: req.user._id, body });
  await lead.save();
  await lead.populate("notes.author", "fullName username");
  res.status(201).json({ message: "Lead note added successfully", lead });
});

const exportLeads = asyncHandler(async (req, res) => {
  const leads = await Lead.find(buildLeadFilter(req.user._id, req.query))
    .sort({ createdAt: -1 })
    .lean();
  const escape = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`;
  const rows = [
    ["Name", "Email", "Phone", "Source", "Status", "Message", "Created at"],
    ...leads.map((lead) => [
      lead.name,
      lead.email,
      lead.phone,
      lead.source,
      lead.status,
      lead.message,
      lead.createdAt,
    ]),
  ];
  const csv = rows.map((row) => row.map(escape).join(",")).join("\n");
  res.set("Content-Type", "text/csv; charset=utf-8");
  res.set("Content-Disposition", 'attachment; filename="leads.csv"');
  res.send(csv);
});

module.exports = {
  listLeads,
  updateLeadStatus,
  addLeadNote,
  exportLeads,
  buildLeadFilter,
  LEAD_STATUSES,
};
