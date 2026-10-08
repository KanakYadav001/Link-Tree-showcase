const {
  Profile,
  Product,
  Order,
  Transaction,
  AnalyticsEvent,
  Subscription,
  Plan,
  User,
} = require("../models");
const mongoose = require("mongoose");
const asyncHandler = require("express-async-handler");
const { createUserNotification } = require("./notificationController");
const Razorpay = require("razorpay");
const instance = new Razorpay({
  key_id: process.env.RAZORPAY_TEST_API_KEY,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

const createGuestOrder = asyncHandler(async (req, res) => {
  const { name, email, phone, deliveryInfo, products, profileId } = req.body;

  if (!Array.isArray(products) || products.length === 0) {
    res.status(400);
    throw new Error("Products array is required and cannot be empty");
  }

  const itemsSnapshot = [];

  if (!email || !phone) {
    res.status(400);
    throw new Error("Email and phone are required");
  }

  if (!mongoose.Types.ObjectId.isValid(profileId)) {
    res.status(400);
    throw new Error("Invalid profile ID");
  }

  const profile = await Profile.findOne({
    _id: profileId,
    status: "published",
  });

  if (!profile) {
    res.status(404);
    throw new Error("Profile not found");
  }

  let totalAmount = 0;

  for (const item of products) {
    const { productId, quantity } = item;
    if (
      typeof quantity !== "number" ||
      quantity <= 0 ||
      !Number.isInteger(quantity)
    ) {
      res.status(400);
      throw new Error("Quantity must be a positive integer");
    }

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      res.status(400);
      throw new Error("Invalid product ID");
    }

    const productData = await Product.findOne({
      _id: productId,
      isHidden: false,
      profile: profile._id,
    });

    if (!productData) {
      res.status(404);
      throw new Error("Product not found");
    }

    if (quantity <= 0) {
      res.status(400);
      throw new Error("Quantity must be greater than 0");
    }

    if (productData.stock !== null && quantity > productData.stock) {
      res.status(400);
      throw new Error(
        `Quantity for product ${productData.title} exceeds available stock`,
      );
    }

    const unitPrice =
      productData.discountPrice !== null &&
      productData.discountPrice !== undefined
        ? productData.discountPrice
        : productData.price;

    totalAmount += unitPrice * quantity;

    itemsSnapshot.push({
      product: productData._id,
      nameSnapshot: productData.title,
      priceSnapshot: unitPrice,
      quantity: quantity,
    });
  }

  const orderId = new mongoose.Types.ObjectId();

  const rozerpayinstance = await instance.orders.create({
    amount: totalAmount * 100, // Amount in paise
    currency: "INR",
    receipt: `order_rcptid_${orderId}`,
  });

  if (!rozerpayinstance || !rozerpayinstance.id) {
    res.status(500);
    throw new Error("Failed to create Razorpay order");
  }

  const session = await mongoose.startSession();
  let order;
  let transaction;
  try {
    await session.withTransaction(async () => {
      [order] = await Order.create(
        [
          {
            _id: orderId,
            profile: profile._id,
            seller: profile.owner,
            buyer: { name, email, phone },
            items: itemsSnapshot,
            totalAmount,
            currency: "INR",
            paymentStatus: "pending",
            orderStatus: "new",
            deliveryInfo,
          },
        ],
        { session },
      );

      [transaction] = await Transaction.create(
        [
          {
            onModel: "Order",
            for: order._id,
            amount: totalAmount,
            currency: "INR",
            gateway: "razorpay",
            gatewayTransactionId: rozerpayinstance.id,
            status: "initiated",
          },
        ],
        { session },
      );

      order.transaction = transaction._id;
      await order.save({ session });
    });
  } finally {
    await session.endSession();
  }

  res.status(201).json({
    order: order._id,
    totalAmount,
    currency: order.currency,
    gateway: "razorpay",
    razorpayInstance: rozerpayinstance,
  });
});

const processPaymentWebhook = asyncHandler(async (req, res) => {
  const { razorpayOrderId, razorpayPaymentId, signature } = req.body;

  if (!razorpayOrderId || !razorpayPaymentId || !signature) {
    res.status(400);
    throw new Error("Missing Razorpay payment verification data");
  }
  const secret = process.env.RAZORPAY_KEY_SECRET;
  const {
    validatePaymentVerification,
  } = require("razorpay/dist/utils/razorpay-utils");

  const isValid = validatePaymentVerification(
    { order_id: razorpayOrderId, payment_id: razorpayPaymentId },
    signature,
    secret,
  );

  if (!isValid) {
    res.status(400).send("Invalid signature");
    return;
  }

  const existingTransaction = await Transaction.findOne({
    gatewayTransactionId: razorpayOrderId,
  });

  if (!existingTransaction) {
    res.status(404);
    throw new Error("Transaction not found");
  }

  if (existingTransaction.status === "succeeded") {
    return res.json({
      status: "success",
      message: "Payment already verified",
    });
  }

  const session = await mongoose.startSession();
  let settledSubscription;
  try {
    await session.withTransaction(async () => {
      const transaction = await Transaction.findById(
        existingTransaction._id,
      ).session(session);

      if (!transaction) {
        res.status(404);
        throw new Error("Transaction not found");
      }

      if (transaction.status === "succeeded") return;

      transaction.paymentId = razorpayPaymentId;
      transaction.signature = signature;
      transaction.status = "succeeded";
      await transaction.save({ session });

      if (transaction.onModel === "Subscription") {
        const subscription = await Subscription.findById(
          transaction.for,
        ).session(session);
        if (!subscription) {
          res.status(404);
          throw new Error("Subscription not found");
        }
        const plan = await Plan.findById(subscription.plan).session(session);
        const user = await User.findById(subscription.user).session(session);
        if (!plan || !user) {
          res.status(404);
          throw new Error("Subscription plan or user not found");
        }

        await Subscription.updateMany(
          {
            user: user._id,
            _id: { $ne: subscription._id },
            status: { $in: ["active", "trialing", "past_due"] },
          },
          {
            $set: {
              status: "cancelled",
              autoRenew: false,
              cancelledAt: new Date(),
            },
          },
          { session },
        );
        subscription.status = "active";
        subscription.currentPeriodStart = new Date();
        await subscription.save({ session });
        user.subscription.activePlan = plan._id;
        user.subscription.activeSubscription = subscription._id;
        user.subscription.tier = plan.tier;
        await user.save({ session });
        await createUserNotification({
          userId: user._id,
          title: "Subscription activated",
          body: `${plan.name} is now active on your account.`,
          type: "subscription",
          metadata: { subscriptionId: subscription._id, planId: plan._id },
          session,
        });
        settledSubscription = subscription;
      } else {
        const order = await Order.findById(transaction.for).session(session);

        if (!order) {
          res.status(404);
          throw new Error("Order not found");
        }

        for (const item of order.items) {
          const product = await Product.findById(item.product).session(session);
          if (!product) continue;

          if (product.stock !== null) {
            if (product.stock < item.quantity) {
              throw new Error(
                `Insufficient stock for product ${product.title}`,
              );
            }
            product.stock -= item.quantity;
          }

          product.salesCount += item.quantity;
          await product.save({ session });
        }

        order.paymentStatus = "paid";
        await order.save({ session });

        await AnalyticsEvent.create(
          order.items.map((item) => ({
            profile: order.profile,
            product: item.product,
            type: "purchase",
            quantity: item.quantity,
            occurredAt: new Date(),
            device: "unknown",
          })),
          { session },
        );
        await createUserNotification({
          userId: order.seller,
          title: "Payment received",
          body: `A payment of ${order.totalAmount} ${order.currency} was received for a new order.`,
          type: "order_paid",
          metadata: { orderId: order._id },
          session,
        });
      }
    });
  } finally {
    await session.endSession();
  }

  res.json({
    status: "success",
    orderId:
      existingTransaction.onModel === "Order"
        ? existingTransaction.for
        : undefined,
    subscriptionId: settledSubscription?._id,
    transactionId: existingTransaction._id,
    tier: settledSubscription
      ? (await Plan.findById(settledSubscription.plan).select("tier").lean())
          ?.tier
      : undefined,
  });
});

module.exports = { createGuestOrder, processPaymentWebhook };
