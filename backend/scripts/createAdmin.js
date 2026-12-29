require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

async function createAdmin() {
  const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/tradebridge";
  await mongoose.connect(MONGO_URI);

  const name = process.env.ADMIN_NAME || "Demo Admin";
  const email = (process.env.ADMIN_EMAIL || "admin@demo.local").toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "password123";
  const hashedPassword = await bcrypt.hash(password, 10);

  let admin = await User.findOne({ email });
  if (admin) {
    admin.name = name;
    admin.password = hashedPassword;
    admin.role = "ADMIN";
    admin.approved = true;
    await admin.save();
    console.log(`Updated admin account: ${email}`);
  } else {
    admin = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "ADMIN",
      approved: true
    });
    console.log(`Created admin account: ${email}`);
  }

  await mongoose.disconnect();
  process.exit(0);
}

createAdmin().catch((err) => {
  console.error(err);
  process.exit(1);
});
