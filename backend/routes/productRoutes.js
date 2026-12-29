const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const router = express.Router();
const {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct
} = require("../controllers/productController");
const { protect, allow } = require("../middleware/auth");

const uploadDir = path.join(__dirname, "..", "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname.replace(/\s+/g, "-")}`)
});

const upload = multer({ storage });

router.get("/", getProducts);
router.post("/", protect, allow("SELLER"), upload.single("image"), createProduct);
router.put("/:id", protect, allow("SELLER"), upload.single("image"), updateProduct);
router.delete("/:id", protect, allow("SELLER"), deleteProduct);

module.exports = router;
