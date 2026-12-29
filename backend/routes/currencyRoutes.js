const express = require("express");
const router = express.Router();
const { convertCurrency } = require("../controllers/currencyController");
const { protect, allow } = require("../middleware/auth");

router.post("/convert", protect, allow("SELLER"), convertCurrency);

module.exports = router;
