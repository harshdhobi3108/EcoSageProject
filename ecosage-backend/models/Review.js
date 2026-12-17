
const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
      index: true,
    },

    clerkUserId: {
      type: String,
      required: true,
      index: true,
    },

    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
      validate: {
        validator: Number.isInteger,
        message: "Rating must be a whole number between 1 and 5.",
      },
    },

    title: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },

    comment: {
      type: String,
      required: true,
      trim: true,
      minlength: 20,
      maxlength: 1500,
    },

    verifiedPurchase: {
      type: Boolean,
      default: true,
      immutable: true,
    },
  },
  {
    timestamps: true,
  }
);

// One review per customer for each product.
reviewSchema.index(
  { productId: 1, clerkUserId: 1 },
  { unique: true }
);

reviewSchema.index({ productId: 1, createdAt: -1 });

module.exports =
  mongoose.models.Review ||
  mongoose.model("Review", reviewSchema);
