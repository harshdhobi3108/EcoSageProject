
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const connectToDatabase = require("./config/db");

const app = express();

// ==========================================
// MIDDLEWARE
// ==========================================

app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json({ limit: "1mb" }));

// Connect to MongoDB before handling API requests.
app.use(async (req, res, next) => {
  try {
    await connectToDatabase();
    next();
  } catch (error) {
    console.error("Database connection failed:", error.message);

    res.status(500).json({
      success: false,
      message: "Database connection failed.",
    });
  }
});

// ==========================================
// ROUTES
// ==========================================

const customerRoutes = require("./routes/customer");
const paymentRoutes = require("./routes/payment");
const orderRoutes = require("./routes/orders");
const invoiceRoutes = require("./routes/invoices");
const wishlistRoutes = require("./routes/wishlist");
const reviewRoutes = require("./routes/reviews");
const ecoImpactRoutes = require("./routes/ecoImpact");

// ==========================================
// ROOT ENDPOINT
// ==========================================

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "EcoSage API is running.",
  });
});

// ==========================================
// HEALTH ENDPOINT
// ==========================================

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    database:
      mongoose.connection.readyState === 1
        ? "connected"
        : "disconnected",
  });
});

// ==========================================
// API ROUTE REGISTRATION
// ==========================================

app.use("/api/customer", customerRoutes);

app.use("/api/payment", paymentRoutes);

app.use("/api/orders", orderRoutes);

// Customer invoice endpoints
app.use("/api/invoices", invoiceRoutes);

app.use("/api/wishlist", wishlistRoutes);

app.use("/api/reviews", reviewRoutes);

app.use("/api/eco-impact", ecoImpactRoutes);

// ==========================================
// UNKNOWN API ROUTES
// ==========================================

app.use("/api", (req, res) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found.",
  });
});

// ==========================================
// GLOBAL ERROR HANDLER
// ==========================================

app.use((err, req, res, next) => {
  console.error("API ERROR:", err.message);

  res.status(err.status || 500).json({
    success: false,
    message: "An unexpected server error occurred.",
  });
});

// ==========================================
// LOCAL DEVELOPMENT SERVER
// ==========================================

if (require.main === module) {
  const PORT = process.env.PORT || 5000;

  app.listen(PORT, () => {
    console.log(`EcoSage API running on port ${PORT}`);
  });
}

// ==========================================
// VERCEL SERVERLESS DEPLOYMENT
// ==========================================

module.exports = app;
