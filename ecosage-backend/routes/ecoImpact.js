
const express = require("express");
const mongoose = require("mongoose");

const requireAuth = require("../middleware/auth");
const Order = require("../models/Order");
const Product = require("../models/Product");

const router = express.Router();

router.use(requireAuth);

/* =========================================================
   HELPERS
========================================================= */

const safeNumber = value => {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
};

const validEcoScore = value => {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    value >= 0 &&
    value <= 100
  )
    ? value
    : null;
};

const getVerifiedSustainability = sustainability => {
  const data = sustainability || {};

  const materials = (data.materials || [])
    .filter(
      material =>
        material.verified === true &&
        typeof material.name === "string" &&
        material.name.trim()
    )
    .map(material => ({
      name: material.name,
      description: material.description || ""
    }));

  const certifications = (data.certifications || [])
    .filter(
      certification =>
        certification.verified === true &&
        typeof certification.name === "string" &&
        certification.name.trim()
    )
    .map(certification => ({
      name: certification.name,
      issuer: certification.issuer || ""
    }));

  const packaging = data.packaging;

  const verifiedPackaging =
    packaging?.verified === true
      ? {
          type: packaging.type || "",
          recyclable: packaging.recyclable === true,
          reusable: packaging.reusable === true,
          description: packaging.description || ""
        }
      : null;

  return {
    materials,
    packaging: verifiedPackaging,
    certifications
  };
};

/* =========================================================
   GET CUSTOMER ECO IMPACT
========================================================= */

router.get("/", async (req, res) => {
  try {
    const clerkUserId = req.auth.userId;

    // Only paid and delivered orders belong in this dashboard.
    const orders = await Order.find({
      clerkUserId,
      paymentStatus: "paid",
      orderStatus: "delivered"
    })
      .sort({ createdAt: -1 })
      .lean();

    const productIds = [
      ...new Set(
        orders.flatMap(order =>
          (order.items || [])
            .map(item => item.productId?.toString())
            .filter(
              id =>
                id &&
                mongoose.Types.ObjectId.isValid(id)
            )
        )
      )
    ];

    // Catalog data is used for basic product labels only.
    // Sustainability claims come from the order snapshot.
    const catalogProducts = productIds.length
      ? await Product.find({
          _id: {
            $in: productIds.map(
              id => new mongoose.Types.ObjectId(id)
            )
          }
        })
          .select("name image category brand")
          .lean()
      : [];

    const productMap = new Map(
      catalogProducts.map(product => [
        product._id.toString(),
        product
      ])
    );

    const purchasedProducts = new Map();

    let totalUnits = 0;

    for (const order of orders) {
      for (const item of order.items || []) {
        const productId = item.productId?.toString();

        if (
          !productId ||
          !mongoose.Types.ObjectId.isValid(productId)
        ) {
          continue;
        }

        const quantity = Math.max(
          0,
          Math.floor(safeNumber(item.quantity))
        );

        if (!quantity) continue;

        totalUnits += quantity;

        const itemTotal =
          safeNumber(item.price) * quantity;

        const existing = purchasedProducts.get(productId);

        if (existing) {
          existing.quantityPurchased += quantity;
          existing.totalSpent += itemTotal;
        } else {
          const catalogProduct = productMap.get(productId);

          // This order list is newest-first. The first snapshot
          // encountered is therefore the latest purchase snapshot.
          const snapshot = item.sustainability || null;

          purchasedProducts.set(productId, {
            productId,

            name:
              item.name ||
              catalogProduct?.name ||
              "Product",

            image:
              item.image ||
              catalogProduct?.image ||
              "",

            category: catalogProduct?.category || "",
            brand: catalogProduct?.brand || "",

            ecoScore: snapshot
              ? validEcoScore(snapshot.ecoScore)
              : null,

            quantityPurchased: quantity,
            totalSpent: itemTotal,

            // Do not substitute current catalog sustainability
            // information for an old order without a snapshot.
            sustainability: snapshot
              ? getVerifiedSustainability(snapshot)
              : {
                  materials: [],
                  packaging: null,
                  certifications: []
                },

            hasPurchaseSnapshot: Boolean(snapshot)
          });
        }
      }
    }

    const products = Array.from(
      purchasedProducts.values()
    )
      .map(product => ({
        ...product,
        totalSpent: Number(product.totalSpent.toFixed(2))
      }))
      .sort(
        (a, b) =>
          b.quantityPurchased - a.quantityPurchased
      );

    const totalSpent = orders.reduce(
      (sum, order) =>
        sum + safeNumber(order.total),
      0
    );

    const productsWithEcoScore = products.filter(
      product => product.ecoScore !== null
    ).length;

    const productsWithVerifiedDetails = products.filter(
      product =>
        product.sustainability.materials.length > 0 ||
        product.sustainability.packaging !== null ||
        product.sustainability.certifications.length > 0
    ).length;

    const recentOrders = orders.slice(0, 5).map(order => ({
      orderId: order._id.toString(),
      date: order.createdAt,
      total: safeNumber(order.total),
      currency: order.currency || "INR",

      items: (order.items || []).map(item => ({
        name: item.name || "Product",
        quantity: safeNumber(item.quantity)
      }))
    }));

    return res.json({
      success: true,

      summary: {
        completedOrders: orders.length,
        totalUnits,
        uniqueProducts: products.length,
        productsWithEcoScore,
        productsWithVerifiedDetails,
        totalSpent: Number(totalSpent.toFixed(2)),
        currency: "INR"
      },

      products,
      recentOrders
    });
  } catch (error) {
    console.error("Eco Impact API error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load your Eco Impact dashboard."
    });
  }
});

module.exports = router;
