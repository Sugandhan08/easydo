const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  provider: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  providerProfile: { type: mongoose.Schema.Types.ObjectId, ref: "ProviderProfile" },
  categorySlug: { type: String, required: true },
  status: {
    type: String,
    enum: ["PENDING", "CONFIRMED", "IN_PROGRESS", "COMPLETED", "CANCELLED"],
    default: "PENDING",
  },
  address: { type: String, required: true },
  scheduledAt: { type: Date, required: true },
  totalPrice: { type: Number },
  notes: { type: String },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Booking", bookingSchema);