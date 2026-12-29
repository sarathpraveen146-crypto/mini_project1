const Product = require("../models/Product");

exports.getProducts = async (req, res) => {
  try {
    const products = await Product.find()
      .populate("seller", "name companyName gstNumber companyAddress approved")
      .sort({ createdAt: -1 });
    return res.json(products);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

exports.createProduct = async (req, res) => {
  try {
    if (!req.user.approved) {
      return res.status(403).json({ message: "Seller account is not approved yet" });
    }
    const { name, category, specifications, price, stock, minOrderQuantity } = req.body;
    if (!name || price === undefined || stock === undefined) {
      return res.status(400).json({ message: "Name, price and stock are required" });
    }
    const moq = Number(minOrderQuantity || 1);
    if (moq < 1) {
      return res.status(400).json({ message: "Minimum order quantity must be at least 1" });
    }
    const imagePath = req.file ? `/uploads/${req.file.filename}` : "";
    const product = await Product.create({
      name,
      category: category || "General",
      specifications: specifications || "",
      price: Number(price),
      stock: Number(stock),
      minOrderQuantity: moq,
      image: imagePath,
      seller: req.user._id
    });
    const populated = await product.populate("seller", "name companyName");
    return res.status(201).json(populated);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    if (product.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not your product" });
    }
    const { name, category, specifications, price, stock, minOrderQuantity } = req.body;
    if (name !== undefined) product.name = name;
    if (category !== undefined) product.category = category;
    if (specifications !== undefined) product.specifications = specifications;
    if (price !== undefined) product.price = Number(price);
    if (stock !== undefined) product.stock = Math.max(0, Number(stock));
    if (minOrderQuantity !== undefined) {
      if (Number(minOrderQuantity) < 1) {
        return res.status(400).json({ message: "MOQ must be at least 1" });
      }
      product.minOrderQuantity = Number(minOrderQuantity);
    }
    if (req.file) {
      product.image = `/uploads/${req.file.filename}`;
    }
    await product.save();
    return res.json(product);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    if (product.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not your product" });
    }
    await product.deleteOne();
    return res.json({ message: "Product deleted" });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};
