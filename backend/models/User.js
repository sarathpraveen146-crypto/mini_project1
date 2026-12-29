const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: { type: String, enum: ["ADMIN", "SELLER", "BUYER"], default: "BUYER" },
    companyName: { type: String, default: "" },
    companyAddress: { type: String, default: "" },
    gstNumber: { type: String, default: "" },
    approved: { type: Boolean, default: false },
    premiumFeatured: { type: Boolean, default: false }
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
