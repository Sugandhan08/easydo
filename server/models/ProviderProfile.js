const mongoose = require("mongoose");

const providerSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  categorySlug: { type: String, required: true },
  bio: { type: String },
  hourlyRate: { type: Number, default: 0 },
  rating: { type: Number, default: 0 },
  totalReviews: { type: Number, default: 0 },
  isVerified: { type: Boolean, default: false },
  isAvailable: { type: Boolean, default: true },
  city: { type: String },
});

module.exports = mongoose.model("ProviderProfile", providerSchema);