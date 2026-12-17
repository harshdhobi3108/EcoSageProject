
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const connectToDatabase = require("./config/db");

const app = express();

app.use(cors({
  origin: process.env.FRONTEND_URL,
  methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json({ limit: "1mb" }));

// Import routes after dotenv configuration
const customerRoutes = require("./routes/customer");
const paymentRoutes = require("./routes/payment");
const orderRoutes = require("./routes/orders");
const wishlistRoutes = require("./routes/wishlist");
const reviewRoutes = require("./routes/reviews");
const ecoImpactRoutes = require("./routes/ecoImpact");

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "EcoSage API is running."
  });
});

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    database:
      mongoose.connection.readyState === 1
        ? "connected"
        : "disconnected"
  });
});

// API routes
app.use("/api/customer", customerRoutes);
app.use("/api/payment", paymentRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/wishlist", wishlistRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/eco-impact", ecoImpactRoutes);


// Handle unknown API routes
app.use("/api", (req, res) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found."
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("API ERROR:", err.message);

  res.status(err.status || 500).json({
    success: false,
    message: "An unexpected server error occurred."
  });
});

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectToDatabase();

    app.listen(PORT, () => {
      console.log(`EcoSage API running on port ${PORT}`);

      console.log(
        "Razorpay Key ID:",
        process.env.RAZORPAY_KEY_ID
          ? `${process.env.RAZORPAY_KEY_ID.slice(0, 9)}...`
          : "MISSING"
      );
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
}

startServer();
