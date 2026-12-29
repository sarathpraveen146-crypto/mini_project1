const Cart = require("../models/Cart");
const Product = require("../models/Product");

const populateCart = (cartQuery) =>
  cartQuery.populate({
    path: "items.product",
    populate: { path: "seller", select: "name companyName" }
  });

exports.getCart = async (req, res) => {
  try {
    let cart = await populateCart(Cart.findOne({ user: req.user._id }));
    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] });
    }
    return res.json(cart);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

exports.addToCart = async (req, res) => {
  try {
    const { productId, quantity } = req.body;
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    const qty = Number(quantity || product.minOrderQuantity || 1);
    if (qty > product.stock) {
      return res.status(400).json({ message: "Quantity above available stock" });
    }
    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] });
    }
    const existing = cart.items.find((i) => i.product.equals(productId));
    if (existing) {
      existing.quantity = qty;
    } else {
      cart.items.push({ product: productId, quantity: qty });
    }
    await cart.save();
    cart = await populateCart(Cart.findById(cart._id));
    return res.json(cart);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

exports.updateCartItem = async (req, res) => {
  try {
    const { productId } = req.params;
    const { quantity } = req.body;
    const qty = Number(quantity);
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    if (qty < product.minOrderQuantity) {
      return res.status(400).json({ message: `Minimum order quantity is ${product.minOrderQuantity}` });
    }
    if (qty > product.stock) {
      return res.status(400).json({ message: `Only ${product.stock} units in stock` });
    }
    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }
    const item = cart.items.find((i) => i.product.equals(productId));
    if (!item) {
      return res.status(404).json({ message: "Item not in cart" });
    }
    item.quantity = qty;
    await cart.save();
    cart = await populateCart(Cart.findById(cart._id));
    return res.json(cart);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

exports.removeCartItem = async (req, res) => {
  try {
    const { productId } = req.params;
    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }
    cart.items = cart.items.filter((i) => !i.product.equals(productId));
    await cart.save();
    cart = await populateCart(Cart.findById(cart._id));
    return res.json(cart);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};
