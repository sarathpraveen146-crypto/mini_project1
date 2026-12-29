const express = require("express");
const router = express.Router();
const {
  checkout,
  getOrders,
  approveOrder,
  saveInvoice
} = require("../controllers/orderController");
const { protect, allow } = require("../middleware/auth");

router.post("/", protect, allow("BUYER"), checkout);
router.get("/", protect, allow("BUYER", "SELLER"), getOrders);
router.put("/:id/approve", protect, allow("SELLER"), approveOrder);
router.put("/:id/invoice", protect, allow("SELLER"), saveInvoice);

module.exports = router;
