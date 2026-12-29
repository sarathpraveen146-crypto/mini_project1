const express = require("express");
const router = express.Router();
const { createRfq, getRfqs } = require("../controllers/rfqController");

router.get("/", getRfqs);
router.post("/", createRfq);

module.exports = router;
