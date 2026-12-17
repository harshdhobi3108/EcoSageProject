
const express = require("express");
const mongoose = require("mongoose");

const Order = require("../models/Order");
const requireAuth = require("../middleware/auth");

const router = express.Router();

router.use(requireAuth);

const PAYMENT_STATUSES = ["pending", "paid", "failed"];

const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled"
];

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/* =========================================================
   GET CUSTOMER ORDER HISTORY
   GET /api/orders?page=1&limit=10&orderStatus=shipped
========================================================= */

router.get("/", async (req, res) => {
  try {
    const clerkUserId = req.auth.userId;

    const page = Math.max(
      1,
      Number.parseInt(req.query.page, 10) || 1
    );

    const limit = Math.min(
      50,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 10)
    );

    const skip = (page - 1) * limit;

    const { orderStatus, paymentStatus, search } = req.query;

    if (
      orderStatus &&
      !ORDER_STATUSES.includes(orderStatus)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status filter."
      });
    }

    if (
      paymentStatus &&
      !PAYMENT_STATUSES.includes(paymentStatus)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment status filter."
      });
    }

    const filter = { clerkUserId };

    if (orderStatus) {
      filter.orderStatus = orderStatus;
    }

    if (paymentStatus) {
      filter.paymentStatus = paymentStatus;
    }

    if (typeof search === "string" && search.trim()) {
      const term = escapeRegex(search.trim().slice(0, 100));
      const searchConditions = [
        { razorpayOrderId: { $regex: term, $options: "i" } }
      ];

      if (mongoose.Types.ObjectId.isValid(search.trim())) {
        searchConditions.push({
          _id: new mongoose.Types.ObjectId(search.trim())
        });
      }

      filter.$or = searchConditions;
    }

    const [orders, totalOrders] = await Promise.all([
      Order.find(filter)
        .select("-clerkUserId -__v")
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Order.countDocuments(filter)
    ]);

    const totalPages = Math.ceil(totalOrders / limit);

    return res.status(200).json({
      success: true,
      message: "Order history fetched successfully.",
      orders,
      pagination: {
        currentPage: page,
        limit,
        totalOrders,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1
      }
    });
  } catch (error) {
    console.error("Fetch order history error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch your orders right now."
    });
  }
});

/* =========================================================
   GET SINGLE ORDER DETAILS
   GET /api/orders/:orderId
========================================================= */

router.get("/:orderId", async (req, res) => {
  try {
    const { orderId } = req.params;
    const clerkUserId = req.auth.userId;

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID."
      });
    }

    const order = await Order.findOne({
      _id: orderId,
      clerkUserId
    })
      .select("-clerkUserId -__v")
      .lean();

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Order details fetched successfully.",
      order
    });
  } catch (error) {
    console.error("Fetch order details error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch order details right now."
    });
  }
});

module.exports = router;
