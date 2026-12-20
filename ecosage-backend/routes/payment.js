
const express = require("express");
const crypto = require("crypto");
const mongoose = require("mongoose");
const Razorpay = require("razorpay");

const Customer = require("../models/Customer");
const Order = require("../models/Order");
const Product = require("../models/Product");
const requireAuth = require("../middleware/auth");

const router = express.Router();

/* =========================================================
   RAZORPAY CONFIGURATION
========================================================= */

const keyId = process.env.RAZORPAY_KEY_ID?.trim();
const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();

if (!keyId || !keySecret) {
  throw new Error(
    "Razorpay configuration error: RAZORPAY_KEY_ID or RAZORPAY_KEY_SECRET is missing."
  );
}

if (!["rzp_test_", "rzp_live_"].some(prefix => keyId.startsWith(prefix))) {
  throw new Error("Invalid Razorpay Key ID format.");
}

const razorpay = new Razorpay({
  key_id: keyId,
  key_secret: keySecret
});

/* =========================================================
   CONFIGURATION
========================================================= */

const PROMO_CODES = {
  ECO10: 0.10,
  SAVE15: 0.15,
  GREEN20: 0.20
};

const roundMoney = value =>
  Math.round((value + Number.EPSILON) * 100) / 100;

const getRazorpayError = error => ({
  message: error.message,
  statusCode: error.statusCode,
  code: error.error?.code,
  description: error.error?.description
});

/* =========================================================
   INVOICE HELPERS
========================================================= */

/**
 * Generates a unique invoice reference.
 *
 * Example:
 * ES-2026-A1B2C3D4E5
 *
 * The generated number is stored permanently in MongoDB.
 */
function generateInvoiceNumber() {
  const year = new Date().getFullYear();

  const uniqueReference = crypto
    .randomBytes(5)
    .toString("hex")
    .toUpperCase();

  return `ES-${year}-${uniqueReference}`;
}

/**
 * Assign an invoice to an already-paid order if it
 * does not have one.
 *
 * This also supports older paid orders that existed
 * before invoice functionality was introduced.
 */
async function ensureInvoiceIssued(orderId, clerkUserId) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const currentOrder = await Order.findOne({
      _id: orderId,
      clerkUserId,
      paymentStatus: "paid"
    });

    if (!currentOrder) {
      throw new Error("Paid order not found while issuing invoice.");
    }

    if (currentOrder.invoiceNumber) {
      return currentOrder;
    }

    const invoiceNumber = generateInvoiceNumber();
    const invoiceIssuedAt = new Date();

    try {
      await Order.updateOne(
        {
          _id: orderId,
          clerkUserId,
          paymentStatus: "paid",
          $or: [
            { invoiceNumber: null },
            { invoiceNumber: { $exists: false } }
          ]
        },
        {
          $set: {
            invoiceNumber,
            invoiceIssuedAt
          }
        }
      );
    } catch (error) {
      // Retry if a rare unique-index collision occurs.
      if (error.code === 11000 && attempt < 4) {
        continue;
      }

      throw error;
    }

    const updatedOrder = await Order.findOne({
      _id: orderId,
      clerkUserId
    });

    if (updatedOrder?.invoiceNumber) {
      return updatedOrder;
    }
  }

  throw new Error("Unable to assign a unique invoice number.");
}

/* =========================================================
   SNAPSHOT HELPERS
========================================================= */

const createSustainabilitySnapshot = product => {
  const sustainability = product.sustainability || {};

  const ecoScore =
    typeof product.ecoScore === "number" &&
    Number.isFinite(product.ecoScore) &&
    product.ecoScore >= 0 &&
    product.ecoScore <= 100
      ? product.ecoScore
      : null;

  return {
    ecoScore,

    materials: (sustainability.materials || []).map(material => ({
      name: material.name || "",
      description: material.description || "",
      verified: material.verified === true
    })),

    packaging: {
      type: sustainability.packaging?.type || "",
      recyclable: sustainability.packaging?.recyclable === true,
      reusable: sustainability.packaging?.reusable === true,
      description: sustainability.packaging?.description || "",
      verified: sustainability.packaging?.verified === true
    },

    certifications: (
      sustainability.certifications || []
    ).map(certification => ({
      name: certification.name || "",
      issuer: certification.issuer || "",
      verified: certification.verified === true
    }))
  };
};

router.use(requireAuth);

/* =========================================================
   CREATE PAYMENT ORDER
   POST /api/payment/create-order
========================================================= */

router.post("/create-order", async (req, res) => {
  try {
    const {
      items,
      addressId,
      promoCode = ""
    } = req.body;

    if (
      !Array.isArray(items) ||
      items.length === 0 ||
      items.length > 50
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid or empty cart."
      });
    }

    if (!mongoose.isValidObjectId(addressId)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid delivery address."
      });
    }

    const customer = await Customer.findOne({
      clerkUserId: req.auth.userId
    });

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer profile not found. Please complete your profile."
      });
    }

    const address = customer.addresses.id(addressId);

    if (!address) {
      return res.status(400).json({
        success: false,
        message: "Selected delivery address was not found."
      });
    }

    /* Validate quantities */

    const quantities = new Map();

    for (const item of items) {
      const productId = String(item.productId || item.id || "");
      const quantity = Number(item.quantity);

      if (
        !mongoose.isValidObjectId(productId) ||
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > 100
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid product or quantity in your cart."
        });
      }

      quantities.set(
        productId,
        (quantities.get(productId) || 0) + quantity
      );

      if (quantities.get(productId) > 100) {
        return res.status(400).json({
          success: false,
          message: "Maximum quantity per product is 100."
        });
      }
    }

    /* Fetch trusted product data */

    const productIds = [...quantities.keys()];

    const products = await Product.find({
      _id: { $in: productIds },
      inStock: true
    }).select(
      "name price image inStock ecoScore sustainability"
    );

    if (products.length !== productIds.length) {
      return res.status(400).json({
        success: false,
        message: "One or more products are unavailable or out of stock."
      });
    }

    /* Build order item snapshots */

    const orderItems = products.map(product => {
      const price = Number(product.price);

      if (!Number.isFinite(price) || price <= 0) {
        throw new Error(
          `Invalid database price for product ${product._id}`
        );
      }

      return {
        productId: product._id,
        name: product.name || "EcoSage Product",
        image: product.image || "",
        price,
        quantity: quantities.get(String(product._id)),
        sustainability: createSustainabilitySnapshot(product)
      };
    });

    /* Calculate totals */

    const subtotal = roundMoney(
      orderItems.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
      )
    );

    const shipping = subtotal > 50 ? 0 : 5.99;

    const normalizedCode = String(promoCode)
      .trim()
      .toUpperCase();

    if (normalizedCode && !PROMO_CODES[normalizedCode]) {
      return res.status(400).json({
        success: false,
        message: "Invalid promo code."
      });
    }

    const discountRate = PROMO_CODES[normalizedCode] || 0;
    const discount = roundMoney(subtotal * discountRate);

    const total = roundMoney(
      subtotal + shipping - discount
    );

    if (!Number.isFinite(total) || total <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid order total."
      });
    }

    const amountInPaise = Math.round(total * 100);

    /* Create Razorpay order */

    let razorpayOrder;

    try {
      razorpayOrder = await razorpay.orders.create({
        amount: amountInPaise,
        currency: "INR",
        receipt: `eco_${crypto.randomUUID()}`,
        notes: {
          clerkUserId: req.auth.userId
        }
      });
    } catch (error) {
      console.error(
        "RAZORPAY ORDER CREATION FAILED:",
        getRazorpayError(error)
      );

      return res.status(502).json({
        success: false,
        message:
          error.error?.description ||
          "Razorpay could not create the payment order."
      });
    }

    /* Save pending order */

    let order;

    try {
      order = await Order.create({
        clerkUserId: req.auth.userId,
        razorpayOrderId: razorpayOrder.id,
        items: orderItems,

        address: {
          fullName: address.fullName,
          phone: address.phone,
          addressLine1: address.addressLine1,
          addressLine2: address.addressLine2,
          landmark: address.landmark,
          city: address.city,
          state: address.state,
          postalCode: address.postalCode,
          country: address.country,
          type: address.type
        },

        subtotal,
        shipping,
        discount,
        promoCode: normalizedCode,
        total,
        currency: "INR",
        paymentStatus: "pending",
        orderStatus: "pending",

        invoiceNumber: null,
        invoiceIssuedAt: null
      });
    } catch (error) {
      console.error("MongoDB order save failed:", error);

      return res.status(500).json({
        success: false,
        message:
          "Payment order was created, but saving your order failed. Please contact support before retrying."
      });
    }

    return res.status(201).json({
      success: true,
      message: "Payment order created successfully.",
      orderId: order._id,
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      keyId,

      summary: {
        subtotal,
        shipping,
        discount,
        total
      }
    });
  } catch (error) {
    console.error(
      "CREATE ORDER ERROR:",
      getRazorpayError(error)
    );

    return res.status(500).json({
      success: false,
      message: "Unable to create your order. Please try again."
    });
  }
});

/* =========================================================
   VERIFY PAYMENT
   POST /api/payment/verify-payment
========================================================= */

router.post("/verify-payment", async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    } = req.body;

    if (
      typeof razorpay_order_id !== "string" ||
      typeof razorpay_payment_id !== "string" ||
      typeof razorpay_signature !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment verification details are incomplete."
      });
    }

    const clerkUserId = req.auth.userId;

    const order = await Order.findOne({
      razorpayOrderId: razorpay_order_id,
      clerkUserId
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found."
      });
    }

    /* Already paid: handle verification retries */

    if (order.paymentStatus === "paid") {
      if (order.razorpayPaymentId !== razorpay_payment_id) {
        return res.status(409).json({
          success: false,
          message: "This order has already been paid using another payment."
        });
      }

      const updatedOrder = await ensureInvoiceIssued(
        order._id,
        clerkUserId
      );

      return res.json({
        success: true,
        message: "Payment already verified.",
        order: updatedOrder,
        invoice: {
          invoiceNumber: updatedOrder.invoiceNumber,
          invoiceIssuedAt: updatedOrder.invoiceIssuedAt,
          downloadUrl: `/api/invoices/${updatedOrder._id}/pdf`
        }
      });
    }

    /* Verify signature */

    const expectedSignature = crypto
      .createHmac("sha256", keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest();

    if (!/^[a-fA-F0-9]{64}$/.test(razorpay_signature)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment signature format."
      });
    }

    const receivedSignature = Buffer.from(
      razorpay_signature,
      "hex"
    );

    if (
      receivedSignature.length !== expectedSignature.length ||
      !crypto.timingSafeEqual(
        expectedSignature,
        receivedSignature
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment signature verification failed."
      });
    }

    /* Verify payment directly with Razorpay */

    let payment;

    try {
      payment = await razorpay.payments.fetch(
        razorpay_payment_id
      );
    } catch (error) {
      console.error(
        "RAZORPAY PAYMENT FETCH FAILED:",
        getRazorpayError(error)
      );

      return res.status(502).json({
        success: false,
        message: "Unable to confirm payment with Razorpay."
      });
    }

    if (
      payment.order_id !== razorpay_order_id ||
      payment.status !== "captured" ||
      payment.amount !== Math.round(order.total * 100) ||
      payment.currency !== order.currency
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment details do not match this order."
      });
    }

    /* ======================================
       MARK PAID + ISSUE PERMANENT INVOICE
    ====================================== */

    let updatedOrder = null;

    // Retry in the extremely unlikely event of an invoice
    // number collision with the unique MongoDB index.
    for (let attempt = 0; attempt < 5; attempt++) {
      const invoiceNumber = generateInvoiceNumber();
      const invoiceIssuedAt = new Date();

      try {
        updatedOrder = await Order.findOneAndUpdate(
          {
            _id: order._id,
            clerkUserId,
            paymentStatus: { $ne: "paid" }
          },
          {
            $set: {
              razorpayPaymentId: razorpay_payment_id,
              paymentStatus: "paid",
              orderStatus: "confirmed",
              invoiceNumber,
              invoiceIssuedAt
            }
          },
          {
            new: true,
            runValidators: true
          }
        );

        break;
      } catch (error) {
        if (error.code === 11000 && attempt < 4) {
          continue;
        }

        throw error;
      }
    }

    /*
     * If another simultaneous verification request
     * already completed the update, retrieve its result.
     */
    if (!updatedOrder) {
      const latestOrder = await Order.findOne({
        _id: order._id,
        clerkUserId
      });

      if (
        !latestOrder ||
        latestOrder.paymentStatus !== "paid" ||
        latestOrder.razorpayPaymentId !== razorpay_payment_id
      ) {
        return res.status(409).json({
          success: false,
          message: "Payment status changed. Please refresh your order."
        });
      }

      updatedOrder = await ensureInvoiceIssued(
        latestOrder._id,
        clerkUserId
      );
    }

    /* Successful payment response */

    return res.status(200).json({
      success: true,
      message: "Payment verified and invoice issued successfully.",
      order: updatedOrder,
      invoice: {
        invoiceNumber: updatedOrder.invoiceNumber,
        invoiceIssuedAt: updatedOrder.invoiceIssuedAt,
        downloadUrl: `/api/invoices/${updatedOrder._id}/pdf`
      }
    });
  } catch (error) {
    console.error(
      "PAYMENT VERIFICATION ERROR:",
      getRazorpayError(error)
    );

    return res.status(500).json({
      success: false,
      message: "Unable to verify your payment."
    });
  }
});

module.exports = router;
