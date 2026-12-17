
const mongoose = require("mongoose");

/* =========================================================
   SUSTAINABILITY INFORMATION
========================================================= */

const materialSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
      default: ""
    },
    description: {
      type: String,
      default: ""
    },
    verified: {
      type: Boolean,
      default: false
    }
  },
  { _id: false }
);

const packagingSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      default: ""
    },
    recyclable: {
      type: Boolean,
      default: false
    },
    reusable: {
      type: Boolean,
      default: false
    },
    description: {
      type: String,
      default: ""
    },
    verified: {
      type: Boolean,
      default: false
    }
  },
  { _id: false }
);

const certificationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
      default: ""
    },
    issuer: {
      type: String,
      default: ""
    },
    verified: {
      type: Boolean,
      default: false
    }
  },
  { _id: false }
);

const sustainabilitySchema = new mongoose.Schema(
  {
    materials: {
      type: [materialSchema],
      default: []
    },
    packaging: {
      type: packagingSchema,
      default: () => ({})
    },
    certifications: {
      type: [certificationSchema],
      default: []
    }
  },
  { _id: false }
);

/* =========================================================
   PRODUCT SCHEMA
========================================================= */

const productSchema = new mongoose.Schema(
  {
    name: String,
    description: String,
    price: Number,
    category: String,
    image: String,
    inStock: Boolean,
    ecoScore: Number,
    brand: String,
    tags: [String],

    sustainability: {
      type: sustainabilitySchema,
      default: () => ({})
    }
  },
  {
    collection: "products"
  }
);

module.exports =
  mongoose.models.Product ||
  mongoose.model("Product", productSchema);
