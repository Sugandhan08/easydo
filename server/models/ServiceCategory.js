const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema({
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  icon: { type: String },
  description: { type: String },
  isActive: { type: Boolean, default: true },
});

module.exports = mongoose.model("ServiceCategory", categorySchema);