
const express = require("express");
const mongoose = require("mongoose");

const requireAuth = require("../middleware/auth");
const Wishlist = require("../models/Wishlist");
const Product = require("../models/Product");

const router = express.Router();

// Every wishlist endpoint requires Clerk authentication.
router.use(requireAuth);

// GET /api/wishlist
// Fetch the authenticated customer's saved products.
router.get("/", async (req, res, next) => {
  try {
    const wishlist = await Wishlist.findOne({
      clerkUserId: req.auth.userId,
    }).populate("products");

    const products = (wishlist?.products || [])
      .filter(Boolean)
      .map((product) => ({
        ...product.toObject(),
        id: String(product._id),
      }));

    return res.status(200).json({
      success: true,
      products,
      count: products.length,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/wishlist
// Add a product to the authenticated customer's wishlist.
router.post("/", async (req, res, next) => {
  try {
    const { productId } = req.body;

    if (
      typeof productId !== "string" ||
      !mongoose.isValidObjectId(productId)
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid product ID is required.",
      });
    }

    const product = await Product.findById(productId).select("_id");

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    const wishlist = await Wishlist.findOneAndUpdate(
      { clerkUserId: req.auth.userId },
      {
        $addToSet: {
          products: product._id,
        },
      },
      {
        returnDocument: "after",
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    return res.status(200).json({
      success: true,
      message: "Product saved to your wishlist.",
      count: wishlist.products.length,
    });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/wishlist/:productId
// Remove a saved product.
router.delete("/:productId", async (req, res, next) => {
  try {
    const { productId } = req.params;

    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({
        success: false,
        message: "A valid product ID is required.",
      });
    }

    const wishlist = await Wishlist.findOneAndUpdate(
      { clerkUserId: req.auth.userId },
      {
        $pull: {
          products: new mongoose.Types.ObjectId(productId),
        },
      },
      {
        returnDocument: "after",
      }
    );

    if (!wishlist) {
      return res.status(200).json({
        success: true,
        message: "Wishlist is already empty.",
        count: 0,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product removed from your wishlist.",
      count: wishlist.products.length,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
