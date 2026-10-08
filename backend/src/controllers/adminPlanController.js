//==============Admin Plan Controller==================

const { Plan, AuditLog } = require("../models");
const mongoose = require("mongoose");

//only allow these tiers to be created
const ALLOWED_TIERS = ["free", "premium", "business", "enterprise"];

//use this to validate the billingOptions array in the request body
const ALLOWED_CYCLES = ["monthly", "yearly"];

//check the billingOptions is valid or not
function validateBillingOptions(billingOptions) {
  if (billingOptions == null) return true;
  if (!Array.isArray(billingOptions)) return false;

  return billingOptions.every(
    (option) =>
      option &&
      ALLOWED_CYCLES.includes(option.cycle) &&
      Number.isFinite(option.price) &&
      option.price >= 0 &&
      (option.currency == null || typeof option.currency === "string")
  );
}

//list all plans with optional filters for tier, region, and isActive
const listPlans = async (req, res) => {
  try {
    const { tier, region, isActive } = req.query;

    const filter = {};
    if (tier) filter.tier = tier;
    if (region) filter.region = region;
    if (isActive !== undefined) filter.isActive = isActive === "true";

    const plans = await Plan.find(filter).sort({ createdAt: -1 });

    res.status(200).json({ message: "Plans retrieved successfully", plans });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Error listing plans", error: error.message });
  }
};

//get a plan by its ID
const getPlanById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid plan ID" });
    }

    const plan = await Plan.findById(id);
    if (!plan) {
      return res.status(404).json({ message: "Plan not found" });
    }

    if (!plan.isActive) {
      return res.status(400).json({ message: "Plan is inactive" });
    }

    res.status(200).json({ message: "Plan retrieved successfully", plan });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Error retrieving plan", error: error.message });
  }
};

//create a new plan
const createPlan = async (req, res) => {
  try {
    const {
      name,
      code,
      tier,
      billingOptions = [],
      features = {},
      region = "global",
      trialDays = 0,
    } = req.body;

    if (!name || !code || !tier) {
      return res
        .status(400)
        .json({ message: "name, code, and tier are required" });
    }

    if (trialDays < 0) {
      return res
        .status(400)
        .json({ message: "trialDays must be a non-negative number" });
    }

    if (!ALLOWED_TIERS.includes(tier)) {
      return res
        .status(400)
        .json({ message: `tier must be one of: ${ALLOWED_TIERS.join(", ")}` });
    }

    if (!validateBillingOptions(billingOptions)) {
      return res
        .status(400)
        .json({
          message:
            "billingOptions must be an array of monthly/yearly price objects",
        });
    }

    const existingPlan = await Plan.findOne({ code });
    if (existingPlan) {
      return res.status(409).json({ message: "Plan code already exists" });
    }

    const session = await mongoose.startSession();
    try {
      let plan;
      await session.withTransaction(async () => {
        const [createdPlan] = await Plan.create(
          [
            {
              name,
              code,
              tier,
              billingOptions,
              features,
              region,
              trialDays,
              createdBy: req.admin?.id || req.admin?._id,
            },
          ],
          { session }
        );
        plan = createdPlan;

        await AuditLog.create(
          [
            {
              actorType: "AdminUser",
              actor: req.admin?.id || req.admin?._id,
              action: "plan.create",
              targetModel: "Plan",
              targetId: plan._id,
              metadata: { after: plan.toObject() },
              ipAddress: req.ip,
            },
          ],
          { session }
        );
      });

      res.status(201).json({ message: "Plan created successfully", plan });
    } finally {
      await session.endSession();
    }
  } catch (error) {
    console.error(error);
    if (error.code === 11000) {
      return res.status(409).json({ message: "Plan code already exists" });
    }
    res
      .status(500)
      .json({ message: "Error creating plan", error: error.message });
  }
};

//update an existing plan
const updatePlan = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid plan ID" });
    }

    const plan = await Plan.findById(id);
    if (!plan) {
      return res.status(404).json({ message: "Plan not found" });
    }

    const before = plan.toObject();
    const {
      name,
      code,
      tier,
      billingOptions,
      features,
      region,
      trialDays,
      isActive,
    } = req.body;

    if (!plan.isActive && isActive !== true) {
      return res
        .status(400)
        .json({ message: "Cannot update an inactive plan unless reactivating it" });
    }

    if (name !== undefined) plan.name = name;

    if (code !== undefined) {
      const duplicate = await Plan.findOne({ code, _id: { $ne: id } });
      if (duplicate) {
        return res.status(409).json({ message: "Plan code already exists" });
      }
      plan.code = code;
    }

    if (tier !== undefined) {
      if (!ALLOWED_TIERS.includes(tier)) {
        return res
          .status(400)
          .json({
            message: `tier must be one of: ${ALLOWED_TIERS.join(", ")}`,
          });
      }
      plan.tier = tier;
    }

    if (billingOptions !== undefined) {
      if (!validateBillingOptions(billingOptions)) {
        return res
          .status(400)
          .json({
            message:
              "billingOptions must be an array of monthly/yearly price objects",
          });
      }
      plan.billingOptions = billingOptions;
    }
    if (features !== undefined) plan.features = features;
    if (region !== undefined) plan.region = region;
    if (isActive !== undefined) plan.isActive = isActive;

    if (trialDays !== undefined) {
      if (trialDays < 0) {
        return res
          .status(400)
          .json({ message: "trialDays must be a non-negative number" });
      }
      plan.trialDays = trialDays;
    }

    const session = await mongoose.startSession();
    try {
      await session.withTransaction(async () => {
        await plan.save({ session });

        await AuditLog.create(
          [
            {
              actorType: "AdminUser",
              actor: req.admin?.id || req.admin?._id,
              action: "plan.update",
              targetModel: "Plan",
              targetId: plan._id,
              metadata: { before, after: plan.toObject() },
              ipAddress: req.ip,
            },
          ],
          { session }
        );
      });

      res.status(200).json({ message: "Plan updated successfully", plan });
    } finally {
      await session.endSession();
    }
  } catch (error) {
    console.error(error);
    if (error.code === 11000) {
      return res.status(409).json({ message: "Plan code already exists" });
    }
    res
      .status(500)
      .json({ message: "Error while updating plan", error: error.message });
  }
};

//delete a plan by its ID
const deletePlan = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid plan ID" });
    }

    const plan = await Plan.findById(id);
    if (!plan) {
      return res.status(404).json({ message: "Plan not found" });
    }
    if (!plan.isActive) {
      return res.status(400).json({ message: "Plan is already inactive" });
    }

    const before = plan.toObject();
    plan.isActive = false;

    const session = await mongoose.startSession();
    try {
      await session.withTransaction(async () => {
        await plan.save({ session });

        await AuditLog.create(
          [
            {
              actorType: "AdminUser",
              actor: req.admin?.id || req.admin?._id,
              action: "plan.softDelete",
              targetModel: "Plan",
              targetId: plan._id,
              metadata: { before, after: plan.toObject() },
              ipAddress: req.ip,
            },
          ],
          { session }
        );
      });

      res.status(200).json({ message: "Plan deactivated successfully" });
    } finally {
      await session.endSession();
    }
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Error while deleting plan", error: error.message });
  }
};

module.exports = {
  listPlans,
  createPlan,
  updatePlan,
  deletePlan,
  getPlanById,
};

