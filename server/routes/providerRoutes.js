const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");

const providerSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  categorySlug: String,
  bio: String,
  hourlyRate: Number,
  rating: Number,
  totalReviews: Number,
  isVerified: Boolean,
  isAvailable: Boolean,
  city: String,
});

const ProviderProfile = mongoose.models.ProviderProfile || mongoose.model("ProviderProfile", providerSchema);

// Get providers by category
router.get("/", async (req, res) => {
  try {
    const { category } = req.query;
    console.log("Fetching providers for category:", category);

    const query = { isAvailable: true };
    if (category) query.categorySlug = category;

    const providers = await ProviderProfile.find(query).populate("user", "name avatar email");
    console.log("Found providers:", providers.length);

    res.json(providers);
  } catch (err) {
    console.error("Provider fetch error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// Register as provider
router.post("/", async (req, res) => {
  try {
    const { categorySlug, bio, hourlyRate, city, userId } = req.body;
    const profile = await ProviderProfile.create({
      user: userId,
      categorySlug,
      bio,
      hourlyRate,
      city,
    });
    res.status(201).json(profile);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;