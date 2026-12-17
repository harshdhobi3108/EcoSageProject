const mongoose = require("mongoose");

const addressSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true },
  phone: { type: String, required: true, trim: true },
  addressLine1: { type: String, required: true, trim: true },
  addressLine2: { type: String, default: "" },
  landmark: { type: String, default: "" },
  city: { type: String, required: true, trim: true },
  state: { type: String, required: true, trim: true },
  postalCode: { type: String, required: true, trim: true },
  country: { type: String, default: "India" },
  type: { type: String, enum: ["Home", "Work", "Other"], default: "Home" },
  isDefault: { type: Boolean, default: false }
}, { timestamps: true });

const customerSchema = new mongoose.Schema({
  clerkUserId: { type: String, required: true, unique: true, index: true },
  name: { type: String, default: "" },
  email: { type: String, default: "", lowercase: true },
  phone: { type: String, default: "" },
  addresses: { type: [addressSchema], default: [] }
}, { timestamps: true });

module.exports = mongoose.models.Customer ||
  mongoose.model("Customer", customerSchema);
