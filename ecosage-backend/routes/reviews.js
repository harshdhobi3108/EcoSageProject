
const express = require("express");
const mongoose = require("mongoose");

const Review = require("../models/Review");
const Order = require("../models/Order");
const Product = require("../models/Product");
const requireAuth = require("../middleware/auth");

const router = express.Router();

const VALID_RATINGS = [1, 2, 3, 4, 5];

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

function validateReviewInput(body) {
  const rating = Number(body.rating);
  const title =
    typeof body.title === "string" ? body.title.trim() : "";
  const comment =
    typeof body.comment === "string" ? body.comment.trim() : "";

  if (!VALID_RATINGS.includes(rating) || !Number.isInteger(rating)) {
    return {
      valid: false,
      message: "Please select a rating between 1 and 5 stars.",
    };
  }

  if (title.length > 100) {
    return {
      valid: false,
      message: "Review title cannot exceed 100 characters.",
    };
  }

  if (comment.length < 20 || comment.length > 1500) {
    return {
      valid: false,
      message: "Your review must be between 20 and 1500 characters.",
    };
  }

  return {
    valid: true,
    data: { rating, title, comment },
  };
}

async function hasVerifiedPurchase(clerkUserId, productId) {
  return Boolean(
    await Order.exists({
      clerkUserId,
      paymentStatus: "paid",
      orderStatus: "delivered",
      "items.productId": new mongoose.Types.ObjectId(productId),
    })
  );
}

/* =========================================================
   GET PUBLIC PRODUCT REVIEWS
   GET /api/reviews/:productId
========================================================= */

router.get("/:productId", async (req, res) => {
  try {
    const { productId } = req.params;

    if (!isValidObjectId(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    const productExists = await Product.exists({ _id: productId });

    if (!productExists) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    const [reviews, statistics] = await Promise.all([
      Review.find({ productId })
        .select("rating title comment verifiedPurchase createdAt updatedAt")
        .sort({ createdAt: -1 })
        .limit(100)
        .lean(),

      Review.aggregate([
        {
          $match: {
            productId: new mongoose.Types.ObjectId(productId),
          },
        },
        {
          $group: {
            _id: "$rating",
            count: { $sum: 1 },
            totalRating: { $sum: "$rating" },
          },
        },
      ]),
    ]);

    const distribution = {
      1: 0,
      2: 0,
      3: 0,
      4: 0,
      5: 0,
    };

    let totalReviews = 0;
    let ratingSum = 0;

    for (const item of statistics) {
      distribution[item._id] = item.count;
      totalReviews += item.count;
      ratingSum += item.totalRating;
    }

    return res.status(200).json({
      success: true,
      reviews,
      summary: {
        averageRating:
          totalReviews > 0
            ? Number((ratingSum / totalReviews).toFixed(1))
            : 0,
        totalReviews,
        distribution,
      },
    });
  } catch (error) {
    console.error("Fetch product reviews error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load product reviews.",
    });
  }
});

/* =========================================================
   GET CUSTOMER REVIEW ELIGIBILITY AND EXISTING REVIEW
   GET /api/reviews/:productId/me
========================================================= */

router.get("/:productId/me", requireAuth, async (req, res) => {
  try {
    const { productId } = req.params;
    const clerkUserId = req.auth.userId;

    if (!isValidObjectId(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    const productExists = await Product.exists({ _id: productId });

    if (!productExists) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    const [verifiedPurchase, review] = await Promise.all([
      hasVerifiedPurchase(clerkUserId, productId),

      Review.findOne({ productId, clerkUserId })
        .select("rating title comment verifiedPurchase createdAt updatedAt")
        .lean(),
    ]);

    return res.status(200).json({
      success: true,
      eligible: verifiedPurchase,
      canReview: verifiedPurchase && !review,
      review,
    });
  } catch (error) {
    console.error("Check review eligibility error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to check review eligibility.",
    });
  }
});

/* =========================================================
   CREATE REVIEW
   POST /api/reviews/:productId
========================================================= */

router.post("/:productId", requireAuth, async (req, res) => {
  try {
    const { productId } = req.params;
    const clerkUserId = req.auth.userId;

    if (!isValidObjectId(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    const validation = validateReviewInput(req.body || {});

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: validation.message,
      });
    }

    const productExists = await Product.exists({ _id: productId });

    if (!productExists) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    const verifiedPurchase = await hasVerifiedPurchase(
      clerkUserId,
      productId
    );

    if (!verifiedPurchase) {
      return res.status(403).json({
        success: false,
        message:
          "Only customers with a paid and delivered order can review this product.",
      });
    }

    const existingReview = await Review.exists({
      productId,
      clerkUserId,
    });

    if (existingReview) {
      return res.status(409).json({
        success: false,
        message: "You have already reviewed this product. You can edit your review instead.",
      });
    }

    const review = await Review.create({
      productId,
      clerkUserId,
      ...validation.data,
      verifiedPurchase: true,
    });

    return res.status(201).json({
      success: true,
      message: "Your review has been published.",
      review: {
        rating: review.rating,
        title: review.title,
        comment: review.comment,
        verifiedPurchase: review.verifiedPurchase,
        createdAt: review.createdAt,
        updatedAt: review.updatedAt,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already reviewed this product.",
      });
    }

    console.error("Create review error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to publish your review.",
    });
  }
});

/* =========================================================
   UPDATE OWN REVIEW
   PATCH /api/reviews/:reviewId
========================================================= */

router.patch("/:reviewId", requireAuth, async (req, res) => {
  try {
    const { reviewId } = req.params;
    const clerkUserId = req.auth.userId;

    if (!isValidObjectId(reviewId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid review ID.",
      });
    }

    const validation = validateReviewInput(req.body || {});

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: validation.message,
      });
    }

    const review = await Review.findOneAndUpdate(
      {
        _id: reviewId,
        clerkUserId,
      },
      {
        $set: validation.data,
      },
      {
        returnDocument: "after",
        runValidators: true,
      }
    ).select("rating title comment verifiedPurchase createdAt updatedAt");

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found or you do not have permission to edit it.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Your review has been updated.",
      review,
    });
  } catch (error) {
    console.error("Update review error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update your review.",
    });
  }
});

/* =========================================================
   DELETE OWN REVIEW
   DELETE /api/reviews/:reviewId
========================================================= */

router.delete("/:reviewId", requireAuth, async (req, res) => {
  try {
    const { reviewId } = req.params;
    const clerkUserId = req.auth.userId;

    if (!isValidObjectId(reviewId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid review ID.",
      });
    }

    const review = await Review.findOneAndDelete({
      _id: reviewId,
      clerkUserId,
    });

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found or you do not have permission to delete it.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Your review has been deleted.",
    });
  } catch (error) {
    console.error("Delete review error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete your review.",
    });
  }
});

module.exports = router;
