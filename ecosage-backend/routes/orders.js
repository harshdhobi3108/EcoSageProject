
const express = require("express");
const mongoose = require("mongoose");
const crypto = require("crypto");

const Order = require("../models/Order");
const requireAuth = require("../middleware/auth");

const router = express.Router();

// Generate a unique invoice number.
function generateInvoiceNumber() {
  const year = new Date().getFullYear();
  const reference = crypto
    .randomBytes(5)
    .toString("hex")
    .toUpperCase();

  return `ES-${year}-${reference}`;
}

// Issue an invoice for an already-paid order if it does not exist.
async function ensureInvoiceIssued(orderId, clerkUserId) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const order = await Order.findOne({
      _id: orderId,
      clerkUserId,
      paymentStatus: "paid",
    });

    if (!order) {
      return null;
    }

    // Invoice is already complete.
    if (order.invoiceNumber && order.invoiceIssuedAt) {
      return order;
    }

    try {
      if (order.invoiceNumber) {
        // Preserve the existing invoice number.
        // Only fill in the missing issue date.
        await Order.updateOne(
          {
            _id: orderId,
            clerkUserId,
            paymentStatus: "paid",
            invoiceNumber: order.invoiceNumber,
            $or: [
              { invoiceIssuedAt: null },
              { invoiceIssuedAt: { $exists: false } },
            ],
          },
          {
            $set: {
              invoiceIssuedAt: new Date(),
            },
          }
        );
      } else {
        // Generate a new invoice number and issue date.
        await Order.updateOne(
          {
            _id: orderId,
            clerkUserId,
            paymentStatus: "paid",
            $or: [
              { invoiceNumber: null },
              { invoiceNumber: { $exists: false } },
            ],
          },
          {
            $set: {
              invoiceNumber: generateInvoiceNumber(),
              invoiceIssuedAt: new Date(),
            },
          }
        );
      }

      // Fetch the updated order.
      const updatedOrder = await Order.findOne({
        _id: orderId,
        clerkUserId,
        paymentStatus: "paid",
      });

      if (
        updatedOrder?.invoiceNumber &&
        updatedOrder?.invoiceIssuedAt
      ) {
        return updatedOrder;
      }
    } catch (error) {
      // Retry if another request generated the same invoice number.
      if (error.code === 11000 && attempt < 4) {
        continue;
      }

      throw error;
    }
  }

  throw new Error("Unable to issue invoice for paid order.");
}

// Escape special regex characters in search input.
function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/*
|--------------------------------------------------------------------------
| GET /api/orders
|--------------------------------------------------------------------------
| Get authenticated customer's order history.
| Supports:
| - Order status filter
| - Payment status filter
| - Search by Razorpay order ID or MongoDB order ID
| - Pagination
| - Automatic invoice issuance for paid orders
|--------------------------------------------------------------------------
*/

router.get("/", requireAuth, async (req, res) => {
  try {
    const clerkUserId = req.auth.userId;

    const {
      status,
      paymentStatus,
      search,
    } = req.query;

    const page = Math.max(
      1,
      parseInt(req.query.page, 10) || 1
    );

    const limit = Math.min(
      50,
      Math.max(1, parseInt(req.query.limit, 10) || 10)
    );

    const skip = (page - 1) * limit;

    const filter = {
      clerkUserId,
    };

    // Order status filter.
    if (status && status !== "all") {
      filter.orderStatus = status;
    }

    // Payment status filter.
    if (paymentStatus && paymentStatus !== "all") {
      filter.paymentStatus = paymentStatus;
    }

    // Search by Razorpay order ID or MongoDB order ID.
    if (search && search.trim()) {
      const searchValue = search.trim();
      const searchRegex = new RegExp(
        escapeRegex(searchValue),
        "i"
      );

      const searchConditions = [
        {
          razorpayOrderId: searchRegex,
        },
      ];

      if (mongoose.Types.ObjectId.isValid(searchValue)) {
        searchConditions.push({
          _id: new mongoose.Types.ObjectId(searchValue),
        });
      }

      filter.$or = searchConditions;
    }

    // Fetch orders and total count.
    const [orders, totalOrders] = await Promise.all([
      Order.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .select("-clerkUserId -__v")
        .lean(),

      Order.countDocuments(filter),
    ]);

    /*
     * Automatically issue invoices for paid orders
     * that do not have complete invoice details.
     *
     * This also handles orders paid before the
     * invoice feature was implemented.
     */
    const updatedOrders = await Promise.all(
      orders.map(async (order) => {
        if (order.paymentStatus !== "paid") {
          return order;
        }

        try {
          const updatedOrder = await ensureInvoiceIssued(
            order._id,
            clerkUserId
          );

          if (updatedOrder) {
            const plainOrder = updatedOrder.toObject();

            delete plainOrder.clerkUserId;
            delete plainOrder.__v;

            return plainOrder;
          }

          return order;
        } catch (invoiceError) {
          console.error(
            `Invoice issuance failed for order ${order._id}:`,
            invoiceError
          );

          // Do not fail the complete order history
          // if invoice generation encounters an error.
          return order;
        }
      })
    );

    return res.status(200).json({
      success: true,
      orders: updatedOrders,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalOrders / limit),
        totalOrders,
        limit,
        hasNextPage: page < Math.ceil(totalOrders / limit),
        hasPreviousPage: page > 1,
      },
    });
  } catch (error) {
    console.error("Get orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch orders.",
    });
  }
});

/*
|--------------------------------------------------------------------------
| GET /api/orders/:orderId
|--------------------------------------------------------------------------
| Get a specific order belonging to the authenticated customer.
|--------------------------------------------------------------------------
*/

router.get("/:orderId", requireAuth, async (req, res) => {
  try {
    const clerkUserId = req.auth.userId;
    const { orderId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    let order = await Order.findOne({
      _id: orderId,
      clerkUserId,
    }).select("-clerkUserId -__v");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    // Automatically issue an invoice for an existing paid order.
    if (order.paymentStatus === "paid") {
      try {
        const updatedOrder = await ensureInvoiceIssued(
          order._id,
          clerkUserId
        );

        if (updatedOrder) {
          order = updatedOrder;
        }
      } catch (invoiceError) {
        console.error(
          `Invoice issuance failed for order ${orderId}:`,
          invoiceError
        );
      }
    }

    return res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    console.error("Get order details error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch order details.",
    });
  }
});

module.exports = router;
