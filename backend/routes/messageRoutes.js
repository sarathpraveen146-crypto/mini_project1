const express = require("express");
const router = express.Router();
const { getMessages, sendMessage } = require("../controllers/messageController");
const { protect, allow } = require("../middleware/auth");

router.use(protect, allow("BUYER", "SELLER"));

router.get("/:orderId", getMessages);
router.post("/", sendMessage);

module.exports = router;
