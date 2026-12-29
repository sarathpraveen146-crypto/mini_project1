const express = require("express");
const router = express.Router();
const {
  getUsers,
  getOrders,
  approveSeller,
  rejectSeller
} = require("../controllers/adminController");
const { protect, allow } = require("../middleware/auth");

router.use(protect, allow("ADMIN"));

router.get("/users", getUsers);
router.get("/orders", getOrders);
router.put("/sellers/:id/approve", approveSeller);
router.delete("/sellers/:id/reject", rejectSeller);

module.exports = router;
