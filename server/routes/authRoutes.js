const express = require("express");
const router = express.Router();
const { register, login, getMe, sendOtp, verifyOtp } = require("../controllers/authController"); // add sendOtp, verifyOtp
const protect = require("../middleware/auth");

router.post("/register", register);
router.post("/login", login);
router.get("/me", protect, getMe);
router.post("/send-otp", sendOtp);   // ← add this
router.post("/verify-otp", verifyOtp); // ← add this

module.exports = router;