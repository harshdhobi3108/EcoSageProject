const express = require("express");
const mongoose = require("mongoose");
const Customer = require("../models/Customer");
const requireAuth = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth);

router.get("/me", async (req, res) => {
  try {
    const customer = await Customer.findOne({
      clerkUserId: req.auth.userId
    });

    res.json({ success: true, customer });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Unable to load profile." });
  }
});

router.post("/me", async (req, res) => {
  try {
    const { name, email, phone } = req.body;

    if (!name?.trim() || !email?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Name and email are required."
      });
    }

    const customer = await Customer.findOneAndUpdate(
      { clerkUserId: req.auth.userId },
      {
        $set: {
          name: name.trim(),
          email: email.trim().toLowerCase(),
          ...(typeof phone === "string" ? { phone: phone.trim() } : {})
        },
        $setOnInsert: { clerkUserId: req.auth.userId }
      },
      { new: true, upsert: true, runValidators: true }
    );

    res.json({ success: true, customer });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Unable to save profile." });
  }
});

router.post("/addresses", async (req, res) => {
  try {
    const {
      fullName, phone, addressLine1, addressLine2, landmark,
      city, state, postalCode, country, type, isDefault
    } = req.body;

    const required = {
      fullName, phone, addressLine1, city, state, postalCode, country
    };

    for (const [key, value] of Object.entries(required)) {
      if (typeof value !== "string" || !value.trim()) {
        return res.status(400).json({
          success: false,
          message: `${key} is required.`
        });
      }
    }

    if (!/^[0-9+\-\s()]{7,20}$/.test(phone.trim())) {
      return res.status(400).json({
        success: false,
        message: "Invalid phone number."
      });
    }

    if (!/^[a-zA-Z0-9\s-]{4,12}$/.test(postalCode.trim())) {
      return res.status(400).json({
        success: false,
        message: "Invalid postal code."
      });
    }

    if (type && !["Home", "Work", "Other"].includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid address type."
      });
    }

    let customer = await Customer.findOne({
      clerkUserId: req.auth.userId
    });

    if (!customer) {
      customer = new Customer({ clerkUserId: req.auth.userId });
    }

    const makeDefault = Boolean(isDefault) || customer.addresses.length === 0;

    if (makeDefault) {
      customer.addresses.forEach(address => {
        address.isDefault = false;
      });
    }

    customer.addresses.push({
      fullName: fullName.trim(),
      phone: phone.trim(),
      addressLine1: addressLine1.trim(),
      addressLine2: addressLine2?.trim() || "",
      landmark: landmark?.trim() || "",
      city: city.trim(),
      state: state.trim(),
      postalCode: postalCode.trim(),
      country: country.trim(),
      type: type || "Home",
      isDefault: makeDefault
    });

    await customer.save();

    res.status(201).json({
      success: true,
      customer,
      message: "Address saved successfully."
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Unable to save address." });
  }
});

router.patch("/addresses/:addressId/default", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.addressId)) {
      return res.status(400).json({ success: false, message: "Invalid address ID." });
    }

    const customer = await Customer.findOne({
      clerkUserId: req.auth.userId
    });

    if (!customer) {
      return res.status(404).json({ success: false, message: "Customer not found." });
    }

    const selected = customer.addresses.id(req.params.addressId);

    if (!selected) {
      return res.status(404).json({ success: false, message: "Address not found." });
    }

    customer.addresses.forEach(address => {
      address.isDefault = address._id.equals(selected._id);
    });

    await customer.save();

    res.json({ success: true, customer });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Unable to update address." });
  }
});

router.delete("/addresses/:addressId", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.addressId)) {
      return res.status(400).json({ success: false, message: "Invalid address ID." });
    }

    const customer = await Customer.findOne({
      clerkUserId: req.auth.userId
    });

    if (!customer) {
      return res.status(404).json({ success: false, message: "Customer not found." });
    }

    const address = customer.addresses.id(req.params.addressId);

    if (!address) {
      return res.status(404).json({ success: false, message: "Address not found." });
    }

    const wasDefault = address.isDefault;
    address.deleteOne();

    if (wasDefault && customer.addresses.length > 0) {
      customer.addresses[0].isDefault = true;
    }

    await customer.save();

    res.json({ success: true, customer });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Unable to delete address." });
  }
});

module.exports = router;
