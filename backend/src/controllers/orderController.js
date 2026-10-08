const { Order } = require("../models");
const asyncHandler = require("express-async-handler");
const mongoose = require("mongoose");
const ALLOWED_ORDER_STATUS = ["new", "processing", "completed", "cancelled"];
const ALLOWED_PAYMENT_STATUS = ["pending", "paid", "failed", "refunded"];

const getOrders = asyncHandler(async (req, res) => {
  const user = req.user._id;
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const skip = (page - 1) * limit;

  const query = { seller: user };

  if (req.query.status && ALLOWED_ORDER_STATUS.includes(req.query.status)) {
    query.orderStatus = req.query.status;
  }

  if (
    req.query.paymentStatus &&
    ALLOWED_PAYMENT_STATUS.includes(req.query.paymentStatus)
  ) {
    query.paymentStatus = req.query.paymentStatus;
  }
  if (req.query.from || req.query.to) {
    query.createdAt = {
      ...(req.query.from ? { $gte: new Date(req.query.from) } : {}),
      ...(req.query.to ? { $lte: new Date(req.query.to) } : {}),
    };
  }

  const [orders, total] = await Promise.all([
    Order.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Order.countDocuments(query),
  ]);

  res.json({
    orders,
    pagination: {
      page,
      total,
      limit,
    },
  });
});

const getOrderById = asyncHandler(async (req, res) => {
  const orderId = req.params.id;
  const user = req.user._id;

  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    res.status(400);
    throw new Error("Invalid order ID");
  }

  const order = await Order.findOne({ _id: orderId, seller: user })
    .populate("items.product", "title price")
    .lean();

  if (!order) {
    res.status(404);
    throw new Error("Order not found or you do not have permission to view it");
  }

  res.json(order);
});

const updateOrderById = asyncHandler(async (req, res) => {
  const orderId = req.params.id;
  const user = req.user._id;

  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    res.status(400);
    throw new Error("Invalid order ID");
  }

  const { orderStatus } = req.body;

  if (!ALLOWED_ORDER_STATUS.includes(orderStatus)) {
    res.status(400);
    throw new Error("Invalid order status");
  }

  const order = await Order.findOneAndUpdate(
    { _id: orderId, seller: user },
    { orderStatus },
    { new: true },
  );

  if (!order) {
    res.status(404);
    throw new Error(
      "Order not found or you do not have permission to update it",
    );
  }

  res.json({ message: "Order status updated successfully", order });
});

module.exports = {
  getOrders,
  getOrderById,
  updateOrderById,
};
