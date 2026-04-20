const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const protect = require("../middleware/auth");

const reviewSchema = new mongoose.Schema({
  booking: { type: mongoose.Schema.Types.ObjectId },
  customer: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  provider: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  rating: Number,
  comment: String,
  createdAt: { type: Date, default: Date.now },
});

const providerSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId },
  rating: Number,
  totalReviews: Number,
});

const Review = mongoose.models.Review || mongoose.model("Review", reviewSchema);
const ProviderProfile = mongoose.models.ProviderProfile || mongoose.model("ProviderProfile", providerSchema);

router.post("/", protect, async (req, res) => {
  try {
    const { bookingId, providerId, rating, comment } = req.body;

    const existing = await Review.findOne({ booking: bookingId });
    if (existing) {
      return res.status(409).json({ error: "Already reviewed" });
    }

    await Review.create({
      booking: bookingId,
      customer: req.user.id,
      provider: providerId,
      rating,
      comment,
    });

    // Update provider average rating
    const reviews = await Review.find({ provider: providerId });
    const avg = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;

    await ProviderProfile.findOneAndUpdate(
      { user: providerId },
      { rating: parseFloat(avg.toFixed(1)), totalReviews: reviews.length }
    );

    res.status(201).json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;