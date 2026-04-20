const express = require("express");
const router = express.Router();
const protect = require("../middleware/auth");
const upload = require("../middleware/upload");
const User = require("../models/User");
const ProviderProfile = require("../models/ProviderProfile");

router.post("/avatar", protect, upload.single("avatar"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });
    const imageUrl = `/uploads/${req.file.filename}`;
    await User.findByIdAndUpdate(req.user.id, { avatar: imageUrl });
    res.json({ success: true, imageUrl });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Upload failed" });
  }
});

router.post("/service-images", protect, upload.array("images", 5), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: "No files uploaded" });
    }
    const imageUrls = req.files.map((f) => `/uploads/${f.filename}`);
    await ProviderProfile.findOneAndUpdate(
      { user: req.user.id },
      { $push: { images: { $each: imageUrls } } }
    );
    res.json({ success: true, imageUrls });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Upload failed" });
  }
});

module.exports = router;