
const mongoose = require("mongoose");

/* =========================================================
   DELIVERY ADDRESS SNAPSHOT
========================================================= */

const orderAddressSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    addressLine1: { type: String, required: true, trim: true },
    addressLine2: { type: String, default: "" },
    landmark: { type: String, default: "" },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    postalCode: { type: String, required: true, trim: true },
    country: { type: String, default: "India" },
    type: {
      type: String,
      enum: ["Home", "Work", "Other"],
      default: "Home"
    }
  },
  { _id: false }
);

/* =========================================================
   SUSTAINABILITY SNAPSHOT
========================================================= */

const materialSnapshotSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, default: "" },
    description: { type: String, default: "" },
    verified: { type: Boolean, default: false }
  },
  { _id: false }
);

const packagingSnapshotSchema = new mongoose.Schema(
  {
    type: { type: String, default: "" },
    recyclable: { type: Boolean, default: false },
    reusable: { type: Boolean, default: false },
    description: { type: String, default: "" },
    verified: { type: Boolean, default: false }
  },
  { _id: false }
);

const certificationSnapshotSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, default: "" },
    issuer: { type: String, default: "" },
    verified: { type: Boolean, default: false }
  },
  { _id: false }
);

const sustainabilitySnapshotSchema = new mongoose.Schema(
  {
    ecoScore: {
      type: Number,
      min: 0,
      max: 100,
      default: null
    },
    materials: {
      type: [materialSnapshotSchema],
      default: []
    },
    packaging: {
      type: packagingSnapshotSchema,
      default: () => ({})
    },
    certifications: {
      type: [certificationSnapshotSchema],
      default: []
    }
  },
  { _id: false }
);

/* =========================================================
   ORDER ITEM
========================================================= */

const orderItemSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true
    },
    name: { type: String, required: true },
    image: { type: String, default: "" },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },

    sustainability: {
      type: sustainabilitySnapshotSchema,
      default: undefined
    }
  },
  { _id: false }
);

/* =========================================================
   MAIN ORDER
========================================================= */

const orderSchema = new mongoose.Schema(
  {
    clerkUserId: {
      type: String,
      required: true,
      index: true
    },

    razorpayOrderId: {
      type: String,
      required: true,
      unique: true
    },

    razorpayPaymentId: {
      type: String,
      default: null
    },

    // ======================================
    // INVOICE INFORMATION
    // ======================================

    invoiceNumber: {
      type: String,
      default: null,
      trim: true
    },

    invoiceIssuedAt: {
      type: Date,
      default: null
    },

    items: {
      type: [orderItemSchema],
      required: true,
      validate: {
        validator: items => items.length > 0,
        message: "Order must contain at least one item."
      }
    },

    address: {
      type: orderAddressSchema,
      required: true
    },

    subtotal: { type: Number, required: true, min: 0 },
    shipping: { type: Number, required: true, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    promoCode: { type: String, default: "" },
    total: { type: Number, required: true, min: 0 },
    currency: { type: String, default: "INR" },

    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed"],
      default: "pending"
    },

    orderStatus: {
      type: String,
      enum: [
        "pending",
        "confirmed",
        "processing",
        "shipped",
        "delivered",
        "cancelled"
      ],
      default: "pending"
    }
  },
  {
    timestamps: true
  }
);

/* =========================================================
   INDEXES
========================================================= */

orderSchema.index({ clerkUserId: 1, createdAt: -1 });

orderSchema.index(
  { razorpayPaymentId: 1 },
  { unique: true, sparse: true }
);

// Unique invoice numbers. Multiple null values are allowed.
orderSchema.index(
  { invoiceNumber: 1 },
  {
    unique: true,
    partialFilterExpression: {
      invoiceNumber: { $type: "string" }
    }
  }
);

/* =========================================================
   EXPORT
========================================================= */

module.exports =
  mongoose.models.Order ||
  mongoose.model("Order", orderSchema);
