require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Product = require("../models/Product");
const Cart = require("../models/Cart");
const Order = require("../models/Order");
const Message = require("../models/Message");
const Rfq = require("../models/Rfq");

async function seedDemo() {
  const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/tradebridge";
  await mongoose.connect(MONGO_URI);
  console.log("Connected to MongoDB for seeding...");

  await Promise.all([
    User.deleteMany({}),
    Product.deleteMany({}),
    Cart.deleteMany({}),
    Order.deleteMany({}),
    Message.deleteMany({}),
    Rfq.deleteMany({})
  ]);

  const hash = await bcrypt.hash("password123", 10);

  // 1 Admin
  await User.create({
    name: process.env.ADMIN_NAME || "Demo Admin",
    email: (process.env.ADMIN_EMAIL || "admin@demo.local").toLowerCase(),
    password: hash,
    role: "ADMIN",
    approved: true
  });

  // 4 Approved Sellers + 2 Pending Sellers
  const sellers = await User.insertMany([
    {
      name: "Arun Kumar",
      email: "seller@demo.local",
      password: hash,
      role: "SELLER",
      companyName: "Arun Electronics Pvt. Ltd.",
      companyAddress: "18, Sathy Road, Coimbatore, Tamil Nadu 641004",
      gstNumber: "33ABCDE1234F1Z5",
      approved: true,
      premiumFeatured: true
    },
    {
      name: "Meena Devi",
      email: "nova@demo.local",
      password: hash,
      role: "SELLER",
      companyName: "Nova Fashion",
      companyAddress: "42, Avinashi Road, Tiruppur, Tamil Nadu 641602",
      gstNumber: "33FGHIJ5678K1Z2",
      approved: true
    },
    {
      name: "Karthik Raja",
      email: "greenhome@demo.local",
      password: hash,
      role: "SELLER",
      companyName: "GreenHome Supplies",
      companyAddress: "9, Perundurai Road, Erode, Tamil Nadu 638011",
      gstNumber: "33LMNOP9012Q1Z8",
      approved: true
    },
    {
      name: "Priya Nair",
      email: "prooffice@demo.local",
      password: hash,
      role: "SELLER",
      companyName: "ProOffice Mart",
      companyAddress: "105, Anna Salai, Chennai, Tamil Nadu 600002",
      gstNumber: "33RSTUV3456W1Z4",
      approved: true
    },
    {
      name: "Suresh Babu",
      email: "hardware@demo.local",
      password: hash,
      role: "SELLER",
      companyName: "Kovai Hardware Supplies",
      companyAddress: "77, Mettupalayam Road, Coimbatore, Tamil Nadu 641043",
      gstNumber: "33AABCK7788P1Z2",
      approved: false
    },
    {
      name: "Lakshmi Narayanan",
      email: "paper@demo.local",
      password: hash,
      role: "SELLER",
      companyName: "Sakthi Paper Traders",
      companyAddress: "24, Brough Road, Erode, Tamil Nadu 638001",
      gstNumber: "33AAECS2210Q1Z9",
      approved: false
    }
  ]);

  // 5 Buyers
  const buyers = await User.insertMany([
    { name: "Demo Buyer", email: "buyer@demo.local", password: hash, role: "BUYER", approved: true },
    { name: "Sample Buyer One", email: "buyer1@demo.local", password: hash, role: "BUYER", approved: true },
    { name: "Sample Buyer Two", email: "buyer2@demo.local", password: hash, role: "BUYER", approved: true },
    { name: "Sample Buyer Three", email: "buyer3@demo.local", password: hash, role: "BUYER", approved: true },
    { name: "Sample Buyer Four", email: "buyer4@demo.local", password: hash, role: "BUYER", approved: true }
  ]);

  const [arun, nova, greenHome, proOffice] = sellers;

  // 29 Demo Products
  const productData = [
    // Arun Electronics (8)
    { name: "Industrial 2D Barcode Scanner", category: "Electronics", specifications: "USB & Wireless, IP54 rated, high-speed CMOS", price: 2450, stock: 120, minOrderQuantity: 5, seller: arun._id },
    { name: "Wireless Bluetooth Headset Pro", category: "Electronics", specifications: "ANC, 30h battery, dual-mic noise cancellation", price: 1899, stock: 48, minOrderQuantity: 10, seller: arun._id },
    { name: "USB-C Fast Charger 65W", category: "Electronics", specifications: "GaN technology, PD 3.0, BIS certified", price: 1120, stock: 6, minOrderQuantity: 20, seller: arun._id },
    { name: "Portable Bluetooth Speaker", category: "Electronics", specifications: "20W RMS, IPX7 waterproof, Type-C", price: 2890, stock: 34, minOrderQuantity: 5, seller: arun._id },
    { name: "Smart POS Thermal Printer 80mm", category: "Electronics", specifications: "Auto-cutter, USB + LAN + Bluetooth", price: 4200, stock: 22, minOrderQuantity: 3, seller: arun._id },
    { name: "HDMI 2.1 Braided Cable 2m", category: "Electronics", specifications: "8K 60Hz, 48Gbps, gold-plated", price: 450, stock: 250, minOrderQuantity: 25, seller: arun._id },
    { name: "Gigabit 8-Port Managed Switch", category: "Electronics", specifications: "Metal chassis, VLAN support, PoE+", price: 3600, stock: 18, minOrderQuantity: 4, seller: arun._id },
    { name: "LED Flood Light 100W IP66", category: "Electronics", specifications: "6500K cool white, surge protection", price: 1650, stock: 75, minOrderQuantity: 10, seller: arun._id },

    // Nova Fashion (7)
    { name: "Cotton Kurta - Pack of 5", category: "Fashion", specifications: "100% combed cotton, assorted sizes M-XXL", price: 3200, stock: 64, minOrderQuantity: 3, seller: nova._id },
    { name: "Polo T-Shirt Corporate Pack (10 pcs)", category: "Fashion", specifications: "220 GSM pique cotton, custom embroidery ready", price: 3800, stock: 90, minOrderQuantity: 5, seller: nova._id },
    { name: "Denim Workwear Apron", category: "Fashion", specifications: "Heavyweight 12oz denim, brass rivets", price: 540, stock: 150, minOrderQuantity: 20, seller: nova._id },
    { name: "Safety Reflective Vest (Pack of 10)", category: "Fashion", specifications: "EN ISO 20471 high-visibility mesh", price: 1450, stock: 110, minOrderQuantity: 5, seller: nova._id },
    { name: "Formal Oxford Shirt - Bundle of 6", category: "Fashion", specifications: "Wrinkle-resistant cotton blend", price: 4100, stock: 42, minOrderQuantity: 4, seller: nova._id },
    { name: "Canvas Tote Bag Wholesale (25 pcs)", category: "Fashion", specifications: "320 GSM natural canvas, screen-print ready", price: 2250, stock: 80, minOrderQuantity: 5, seller: nova._id },
    { name: "Sports Tracksuit Set (5 pcs)", category: "Fashion", specifications: "Moisture-wicking polyester, zip pockets", price: 4750, stock: 30, minOrderQuantity: 3, seller: nova._id },

    // GreenHome Supplies (6)
    { name: "Stainless Steel Cookware Set", category: "Home & Kitchen", specifications: "5-piece tri-ply induction compatible", price: 5499, stock: 25, minOrderQuantity: 2, seller: greenHome._id },
    { name: "Insulated Vacuum Flask 1L (Pack of 6)", category: "Home & Kitchen", specifications: "304 food-grade steel, 24h hot/cold", price: 3300, stock: 60, minOrderQuantity: 4, seller: greenHome._id },
    { name: "Microfiber Cleaning Cloths (50 pcs)", category: "Home & Kitchen", specifications: "350 GSM, lint-free 40x40cm", price: 1200, stock: 140, minOrderQuantity: 10, seller: greenHome._id },
    { name: "Ceramic Coffee Mug Set (12 pcs)", category: "Home & Kitchen", specifications: "330ml matte finish, dishwasher safe", price: 1680, stock: 55, minOrderQuantity: 5, seller: greenHome._id },
    { name: "Bamboo Cutting Board (Pack of 8)", category: "Home & Kitchen", specifications: "Eco-friendly organic bamboo with juice groove", price: 2400, stock: 40, minOrderQuantity: 4, seller: greenHome._id },
    { name: "Air-Tight Glass Storage Jars (10 pcs)", category: "Home & Kitchen", specifications: "Borosilicate glass, 1000ml", price: 2950, stock: 35, minOrderQuantity: 3, seller: greenHome._id },

    // ProOffice Mart (8: 5 Office Supplies + 3 Industrial)
    { name: "A4 Copier Paper 75 GSM (10 reams)", category: "Office Supplies", specifications: "500 sheets/ream, 98% brightness", price: 2150, stock: 300, minOrderQuantity: 4, seller: proOffice._id },
    { name: "Ergonomic Mesh Office Chair", category: "Office Supplies", specifications: "Lumbar support, class-4 hydraulic, 3yr warranty", price: 6750, stock: 18, minOrderQuantity: 1, seller: proOffice._id },
    { name: "Whiteboard Magnetic 4x3 ft", category: "Office Supplies", specifications: "Aluminum frame, marker tray included", price: 2600, stock: 28, minOrderQuantity: 2, seller: proOffice._id },
    { name: "Gel Pen Box (100 pcs Blue)", category: "Office Supplies", specifications: "0.5mm smooth tip, waterproof ink", price: 680, stock: 200, minOrderQuantity: 10, seller: proOffice._id },
    { name: "Spiral Notebook A5 (Pack of 20)", category: "Office Supplies", specifications: "160 ruled pages, 70 GSM paper", price: 1350, stock: 120, minOrderQuantity: 5, seller: proOffice._id },
    { name: "Heavy Duty Packaging Tape (36 rolls)", category: "Industrial", specifications: "48mm x 65m, 45 micron BOPP", price: 1580, stock: 160, minOrderQuantity: 5, seller: proOffice._id },
    { name: "Corrugated Shipping Boxes (50 pcs)", category: "Industrial", specifications: "5-ply kraft, 12x10x8 inches", price: 2300, stock: 95, minOrderQuantity: 4, seller: proOffice._id },
    { name: "Stretch Wrap Film Roll (6 rolls)", category: "Industrial", specifications: "500mm x 300m, 23 micron LLDPE", price: 2750, stock: 50, minOrderQuantity: 3, seller: proOffice._id }
  ];

  const products = await Product.insertMany(productData);

  // Sample Orders
  const demoBuyer = buyers[0];
  const sampleBuyer1 = buyers[1];

  await Order.create({
    orderCode: "ORD-1042",
    buyer: demoBuyer._id,
    seller: arun._id,
    items: [
      { product: products[0]._id, name: products[0].name, quantity: 5, price: 2450 },
      { product: products[1]._id, name: products[1].name, quantity: 10, price: 1899 }
    ],
    totalAmount: 31240,
    address: "14, Kalingarayan Street, Erode, Tamil Nadu 638001",
    mobile: "+91 98430 12345",
    status: "PENDING"
  });

  await Order.create({
    orderCode: "ORD-1039",
    buyer: demoBuyer._id,
    seller: nova._id,
    items: [
      { product: products[8]._id, name: products[8].name, quantity: 3, price: 3200 }
    ],
    totalAmount: 9600,
    address: "14, Kalingarayan Street, Erode, Tamil Nadu 638001",
    mobile: "+91 98430 12345",
    status: "APPROVED",
    invoice: {
      incoterm: "FOB",
      namedPlace: "Chennai Port",
      packing: 450,
      other: 0,
      invoiceTotal: 10050,
      invoiceNumber: "INV-2026-1039",
      generatedDate: new Date()
    }
  });

  await Order.create({
    orderCode: "ORD-1038",
    buyer: sampleBuyer1._id,
    seller: arun._id,
    items: [
      { product: products[1]._id, name: products[1].name, quantity: 10, price: 1899 }
    ],
    totalAmount: 18990,
    address: "22, Cross Cut Road, Coimbatore, Tamil Nadu 641012",
    mobile: "+91 98940 54321",
    status: "APPROVED",
    invoice: {
      incoterm: "EXW",
      namedPlace: "Coimbatore",
      packing: 0,
      other: 0,
      invoiceTotal: 18990,
      invoiceNumber: "INV-2026-1038",
      generatedDate: new Date()
    }
  });

  console.log("Seeded 1 admin, 6 sellers (4 approved, 2 pending), 5 buyers, 29 products, and 3 sample orders.");
  await mongoose.disconnect();
  process.exit(0);
}

seedDemo().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
