const express = require("express");
const router = express.Router();
const protect = require("../middleware/auth");
const Booking = require("../models/Booking");
const ProviderProfile = require("../models/ProviderProfile");

// Create booking
router.post("/", protect, async (req, res) => {
  try {
    const { providerProfileId, categorySlug, address, scheduledAt, notes } = req.body;
    if (!providerProfileId) return res.status(400).json({ error: "providerProfileId is required" });

    const profile = await ProviderProfile.findById(providerProfileId);
    if (!profile) return res.status(404).json({ error: "Provider not found" });

    const booking = await Booking.create({
      customer: req.user.id,
      provider: profile.user,
      providerProfile: providerProfileId,
      categorySlug,
      address,
      scheduledAt,
      notes,
      totalPrice: profile.hourlyRate || 0,
    });

    const io = req.app.get("io");
    io.to(profile.user.toString()).emit("new_booking", {
      message: "You have a new booking request!",
      booking,
    });

    res.status(201).json(booking);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error", details: err.message });
  }
});

router.get("/my", protect, async (req, res) => {
  try {
    const bookings = await Booking.find({ customer: req.user.id })
      .populate("provider", "name")
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/provider", protect, async (req, res) => {
  try {
    const bookings = await Booking.find({ provider: req.user.id })
      .populate("customer", "name phone")
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

router.patch("/:id/status", protect, async (req, res) => {
  try {
    const { status } = req.body;
    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status, updatedAt: Date.now() },
      { new: true }
    ).populate("customer", "name").populate("provider", "name");

    const io = req.app.get("io");
    const messages = {
      CONFIRMED: "Your booking has been confirmed! 🎉",
      CANCELLED: "Your booking was cancelled.",
      IN_PROGRESS: "Your service has started! 🔧",
      COMPLETED: "Your service is complete! Please leave a review ⭐",
    };

    io.to(booking.customer._id.toString()).emit("booking_update", {
      message: messages[status] || "Booking status updated",
      booking,
      status,
    });

    res.json(booking);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;