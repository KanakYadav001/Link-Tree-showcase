const asyncHandler = require("express-async-handler");
const mongoose = require("mongoose");
const Razorpay = require("razorpay");
const { Plan, Subscription, Transaction, User } = require("../models");

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_TEST_API_KEY,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

function periodEnd(cycle, start = new Date()) {
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + (cycle === "yearly" ? 365 : 30));
  return end;
}

function publicSubscription(subscription) {
  return subscription?.toObject ? subscription.toObject() : subscription;
}

const getSubscription = asyncHandler(async (req, res) => {
  const subscription = await Subscription.findOne({
    user: req.user._id,
    status: { $in: ["active", "trialing", "past_due"] },
  })
    .sort({ createdAt: -1 })
    .populate("plan")
    .lean();

  if (!subscription) {
    res.status(404);
    throw new Error("Subscription not found");
  }

  res.json({
    subscription,
    plan: subscription.plan,
    tier: req.user.subscription?.tier || subscription.plan?.tier || "free",
    entitlements: subscription.plan?.features || {},
  });
});

const upgradeSubscription = asyncHandler(async (req, res) => {
  const { planId, planCode, cycle = "monthly" } = req.body || {};
  if (!["monthly", "yearly"].includes(cycle)) {
    res.status(400);
    throw new Error("cycle must be monthly or yearly");
  }
  if (!planId && !planCode) {
    res.status(400);
    throw new Error("planId or planCode is required");
  }
  if (planId && !mongoose.Types.ObjectId.isValid(planId)) {
    res.status(400);
    throw new Error("Invalid plan ID");
  }

  const plan = await Plan.findOne({
    ...(planId ? { _id: planId } : { code: planCode }),
    isActive: true,
  });
  if (!plan) {
    res.status(404);
    throw new Error("Active plan not found");
  }
  if (plan.tier === "free") {
    res.status(400);
    throw new Error("Use the cancellation flow to return to the free plan");
  }

  const billing = plan.billingOptions.find((option) => option.cycle === cycle);
  if (!billing || !Number.isFinite(billing.price) || billing.price <= 0) {
    res.status(400);
    throw new Error(
      `No paid ${cycle} billing option is configured for this plan`,
    );
  }

  const razorpayOrder = await razorpay.orders.create({
    amount: Math.round(billing.price * 100),
    currency: billing.currency || "INR",
    receipt: `subscription_${req.user._id}_${Date.now()}`,
  });
  if (!razorpayOrder?.id) {
    res.status(502);
    throw new Error("Unable to create subscription payment order");
  }

  const session = await mongoose.startSession();
  let subscription;
  let transaction;
  try {
    await session.withTransaction(async () => {
      [subscription] = await Subscription.create(
        [
          {
            user: req.user._id,
            plan: plan._id,
            status: "past_due",
            cycle,
            currentPeriodStart: new Date(),
            currentPeriodEnd: periodEnd(cycle),
            autoRenew: true,
          },
        ],
        { session },
      );

      [transaction] = await Transaction.create(
        [
          {
            payer: req.user._id,
            onModel: "Subscription",
            for: subscription._id,
            amount: billing.price,
            currency: billing.currency || "INR",
            gateway: "razorpay",
            gatewayTransactionId: razorpayOrder.id,
            status: "initiated",
            gatewayMeta: { planCode: plan.code, cycle },
          },
        ],
        { session },
      );
    });
  } finally {
    await session.endSession();
  }

  res.status(201).json({
    message: "Subscription checkout created successfully",
    subscription: publicSubscription(subscription),
    transactionId: transaction._id,
    plan,
    razorpayInstance: razorpayOrder,
  });
});

const cancelSubscription = asyncHandler(async (req, res) => {
  const session = await mongoose.startSession();
  let subscription;
  try {
    await session.withTransaction(async () => {
      subscription = await Subscription.findOne({
        user: req.user._id,
        status: { $in: ["active", "trialing", "past_due"] },
      })
        .sort({ createdAt: -1 })
        .session(session);

      if (!subscription) {
        const error = new Error("Active subscription not found");
        error.statusCode = 404;
        throw error;
      }

      subscription.status = "cancelled";
      subscription.autoRenew = false;
      subscription.cancelledAt = new Date();
      await subscription.save({ session });

      const freePlan = await Plan.findOne({
        code: "free",
        isActive: true,
      }).session(session);
      if (!freePlan) throw new Error("Free plan is not configured");

      await User.updateOne(
        { _id: req.user._id },
        {
          $set: {
            "subscription.activePlan": freePlan._id,
            "subscription.activeSubscription": null,
            "subscription.tier": "free",
          },
        },
        { session },
      );
    });
  } finally {
    await session.endSession();
  }

  res.json({
    message: "Subscription cancelled successfully",
    subscription: publicSubscription(subscription),
    tier: "free",
  });
});

module.exports = {
  getSubscription,
  upgradeSubscription,
  cancelSubscription,
  periodEnd,
};
