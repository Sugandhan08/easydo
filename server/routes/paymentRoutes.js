const express = require("express");
const router = express.Router();
const Razorpay = require("razorpay");
const crypto = require("crypto");
const protect = require("../middleware/auth");
const Booking = require("../models/Booking");

router.post("/create-order", protect, async (req, res) => {
  try {
    const { bookingId } = req.body;
    console.log("Creating order for booking:", bookingId);

    const booking = await Booking.findById(bookingId);
    if (!booking) return res.status(404).json({ error: "Booking not found" });

    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    const order = await razorpay.orders.create({
      amount: (booking.totalPrice || 299) * 100,
      currency: "INR",
      receipt: bookingId.toString().slice(0, 40),
    });

    console.log("Order created:", order.id);
    await Booking.findByIdAndUpdate(bookingId, { orderId: order.id });

    res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (err) {
    console.error("CREATE ORDER ERROR:", err.message);
    res.status(500).json({ error: err.message });
  }
});

router.post("/verify", protect, async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, bookingId } = req.body;

    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ error: "Payment verification failed" });
    }

    const booking = await Booking.findByIdAndUpdate(
      bookingId,
      { paymentStatus: "PAID", paymentId: razorpay_payment_id, status: "CONFIRMED" },
      { new: true }
    ).populate("customer", "name");

    const io = req.app.get("io");
    if (io && booking) {
      io.to(booking.provider.toString()).emit("new_booking", {
        message: "Payment received! New booking from " + booking.customer.name,
        booking,
      });
    }

    res.json({ success: true });
  } catch (err) {
    console.error("VERIFY ERROR:", err.message);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;