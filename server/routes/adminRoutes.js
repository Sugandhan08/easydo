const express = require("express");
const router = express.Router();
const protect = require("../middleware/auth");
const User = require("../models/User");
const Booking = require("../models/Booking");
const ProviderProfile = require("../models/ProviderProfile");
const Review = require("../models/Review");

router.get("/stats", protect, async (req, res) => {
  try {
    const [
      totalUsers,
      totalProviders,
      totalBookings,
      completedBookings,
      pendingBookings,
      confirmedBookings,
      cancelledBookings,
      totalReviews,
      revenueData,
      categoryStats,
      recentBookings,
      recentUsers,
      providers,
    ] = await Promise.all([
      User.countDocuments({ role: "CUSTOMER" }),
      User.countDocuments({ role: "PROVIDER" }),
      Booking.countDocuments(),
      Booking.countDocuments({ status: "COMPLETED" }),
      Booking.countDocuments({ status: "PENDING" }),
      Booking.countDocuments({ status: "CONFIRMED" }),
      Booking.countDocuments({ status: "CANCELLED" }),
      Review.countDocuments(),
      Booking.aggregate([
        { $match: { status: "COMPLETED" } },
        { $group: { _id: null, total: { $sum: "$totalPrice" } } },
      ]),
      Booking.aggregate([
        { $group: { _id: "$categorySlug", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 8 },
      ]),
      Booking.find()
        .populate("customer", "name")
        .sort({ createdAt: -1 })
        .limit(10),
      User.find()
        .sort({ createdAt: -1 })
        .limit(10)
        .select("-password"),
      ProviderProfile.find()
        .populate("user", "name")
        .limit(20),
    ]);

    res.json({
      totalUsers,
      totalProviders,
      totalBookings,
      completedBookings,
      pendingBookings,
      confirmedBookings,
      cancelledBookings,
      totalReviews,
      totalRevenue: revenueData[0]?.total || 0,
      categoryStats,
      recentBookings,
      recentUsers,
      providers,
    });
  } catch (err) {
    console.error("Admin stats error:", err);
    res.status(500).json({ error: "Server error" });
  }
});
// Add new provider
router.post("/add-provider", protect, async (req, res) => {
  try {
    const { name, email, phone, password, categorySlug, bio, hourlyRate, city } = req.body;
    const bcrypt = require("bcryptjs");

    const existing = await User.findOne({ email });
    if (existing) return res.status(409).json({ error: "Email already in use" });

    const hashed = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, password: hashed, phone, role: "PROVIDER" });

    await ProviderProfile.create({
      user: user._id,
      categorySlug,
      bio,
      hourlyRate,
      city,
      isAvailable: true,
      isVerified: false,
    });

    res.status(201).json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to add provider" });
  }
});

// Verify provider
router.patch("/verify-provider/:id", protect, async (req, res) => {
  try {
    await ProviderProfile.findByIdAndUpdate(req.params.id, { isVerified: true });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to verify" });
  }
});

// Toggle provider availability
router.patch("/toggle-provider/:id", protect, async (req, res) => {
  try {
    const { isAvailable } = req.body;
    await ProviderProfile.findByIdAndUpdate(req.params.id, { isAvailable });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to update" });
  }
});
module.exports = router;