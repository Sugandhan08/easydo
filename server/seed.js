const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

// Define models inline to avoid import issues
const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  phone: String,
  role: { type: String, default: "PROVIDER" },
});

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

const User = mongoose.models.User || mongoose.model("User", userSchema);
const ProviderProfile = mongoose.models.ProviderProfile || mongoose.model("ProviderProfile", providerSchema);

const providers = [
  { name: "Ravi Kumar", email: "ravi@easydo.com", category: "home-services", rate: 299, city: "Chennai" },
  { name: "Priya Sharma", email: "priya@easydo.com", category: "home-services", rate: 349, city: "Chennai" },
  { name: "Suresh Raja", email: "suresh@easydo.com", category: "beauty", rate: 199, city: "Chennai" },
  { name: "Meena Devi", email: "meena@easydo.com", category: "beauty", rate: 249, city: "Chennai" },
  { name: "Arjun Singh", email: "arjun@easydo.com", category: "bike", rate: 149, city: "Chennai" },
  { name: "Karthik M", email: "karthik@easydo.com", category: "bike", rate: 179, city: "Chennai" },
  { name: "Deepa R", email: "deepa@easydo.com", category: "parcel", rate: 99, city: "Chennai" },
  { name: "Vijay P", email: "vijay@easydo.com", category: "parcel", rate: 129, city: "Chennai" },
  { name: "Anitha K", email: "anitha@easydo.com", category: "kirana", rate: 79, city: "Chennai" },
  { name: "Murugan S", email: "murugan@easydo.com", category: "kirana", rate: 89, city: "Chennai" },
  { name: "Bala T", email: "bala@easydo.com", category: "ride", rate: 59, city: "Chennai" },
  { name: "Selvam R", email: "selvam@easydo.com", category: "ride", rate: 69, city: "Chennai" },
  { name: "Kavitha N", email: "kavitha@easydo.com", category: "care", rate: 399, city: "Chennai" },
  { name: "Lakshmi V", email: "lakshmi@easydo.com", category: "care", rate: 449, city: "Chennai" },
  { name: "Ganesh B", email: "ganesh@easydo.com", category: "learn", rate: 499, city: "Chennai" },
  { name: "Divya M", email: "divya@easydo.com", category: "learn", rate: 549, city: "Chennai" },
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("✅ Connected to MongoDB");

  const hashed = await bcrypt.hash("password123", 12);

  for (const p of providers) {
    let user = await User.findOne({ email: p.email });
    if (!user) {
      user = await User.create({
        name: p.name,
        email: p.email,
        password: hashed,
        phone: "9000000000",
        role: "PROVIDER",
      });
      console.log("Created user:", p.name);
    }

    const exists = await ProviderProfile.findOne({ user: user._id });
    if (!exists) {
      await ProviderProfile.create({
        user: user._id,
        categorySlug: p.category,
        bio: "Experienced professional with 3+ years of service.",
        hourlyRate: p.rate,
        rating: parseFloat((Math.random() * 2 + 3).toFixed(1)),
        totalReviews: Math.floor(Math.random() * 50 + 5),
        isVerified: Math.random() > 0.3,
        isAvailable: true,
        city: p.city,
      });
      console.log("Created provider:", p.name, "-", p.category);
    }
  }

  console.log("\n✅ Seeding complete! 16 providers added.");
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});