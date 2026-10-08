const crypto = require("crypto");
const dns = require("dns").promises;
const asyncHandler = require("express-async-handler");
const { CustomDomain, Profile } = require("../models");

const normalizeDomain = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/\/$/, "");
async function profileFor(userId) {
  const profile = await Profile.findOne({ owner: userId })
    .select("_id customDomain")
    .lean();
  if (!profile) {
    const error = new Error("Profile not found");
    error.statusCode = 404;
    throw error;
  }
  return profile;
}
function dnsRecords(token) {
  return [
    { type: "CNAME", name: "@", value: "domains.linktree.bio" },
    { type: "TXT", name: "_linktree", value: token },
  ];
}

const getDomain = asyncHandler(async (req, res) => {
  const profile = await profileFor(req.user._id);
  const domain = await CustomDomain.findOne({ profile: profile._id })
    .select("+verificationToken")
    .lean();
  res.json({ domain: domain || null });
});

const connectDomain = asyncHandler(async (req, res) => {
  const profile = await profileFor(req.user._id);
  const domainName = normalizeDomain(req.body?.domain);
  if (
    !/^(?=.{4,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/i.test(
      domainName,
    )
  ) {
    res.status(400);
    throw new Error("Enter a valid domain name");
  }
  const token = `linktree-${crypto.randomBytes(16).toString("hex")}`;
  const domain = await CustomDomain.findOneAndUpdate(
    { profile: profile._id },
    {
      $set: {
        domain: domainName,
        verificationStatus: "pending",
        verificationToken: token,
        verifiedAt: null,
        dnsRecords: dnsRecords(token),
      },
    },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
  ).select("+verificationToken");
  await Profile.updateOne(
    { _id: profile._id },
    { $set: { customDomain: domain._id } },
  );
  res
    .status(201)
    .json({
      message: "Custom domain connected. Add the DNS records to verify it.",
      domain,
    });
});

const verifyDomain = asyncHandler(async (req, res) => {
  const profile = await profileFor(req.user._id);
  const domain = await CustomDomain.findOne({
    _id: req.params.id,
    profile: profile._id,
  }).select("+verificationToken");
  if (!domain) {
    res.status(404);
    throw new Error("Custom domain not found");
  }
  try {
    const [cname, txt] = await Promise.all([
      dns.resolveCname(domain.domain).catch(() => []),
      dns.resolveTxt(domain.domain).catch(() => []),
    ]);
    const cnameValid = cname.some(
      (value) => value.replace(/\.$/, "") === "domains.linktree.bio",
    );
    const txtValid = txt.flat().includes(domain.verificationToken);
    domain.verificationStatus = cnameValid && txtValid ? "verified" : "failed";
    domain.verifiedAt =
      domain.verificationStatus === "verified" ? new Date() : null;
    await domain.save();
  } catch {
    domain.verificationStatus = "failed";
    await domain.save();
  }
  res.json({
    message:
      domain.verificationStatus === "verified"
        ? "Domain verified successfully"
        : "DNS records were not found",
    domain,
  });
});

const removeDomain = asyncHandler(async (req, res) => {
  const profile = await profileFor(req.user._id);
  const domain = await CustomDomain.findOneAndDelete({
    _id: req.params.id,
    profile: profile._id,
  });
  if (!domain) {
    res.status(404);
    throw new Error("Custom domain not found");
  }
  await Profile.updateOne(
    { _id: profile._id, customDomain: domain._id },
    { $set: { customDomain: null } },
  );
  res.json({ message: "Custom domain removed successfully" });
});

module.exports = { getDomain, connectDomain, verifyDomain, removeDomain };
