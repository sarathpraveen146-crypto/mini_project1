const Cart = require("../models/Cart");
const Order = require("../models/Order");
const Product = require("../models/Product");

exports.checkout = async (req, res) => {
  try {
    const { address, mobile } = req.body;
    if (!address || !mobile) {
      return res.status(400).json({ message: "Delivery address and mobile number are required" });
    }
    const cart = await Cart.findOne({ user: req.user._id }).populate("items.product");
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: "Your cart is empty" });
    }

    const groups = {};
    for (const line of cart.items) {
      const p = line.product;
      if (!p) {
        return res.status(400).json({ message: "A product in your cart no longer exists" });
      }
      if (line.quantity < p.minOrderQuantity) {
        return res.status(400).json({ message: `${p.name} requires minimum order quantity of ${p.minOrderQuantity}` });
      }
      if (line.quantity > p.stock) {
        return res.status(400).json({ message: `${p.name} has only ${p.stock} units in stock` });
      }
      const key = p.seller.toString();
      groups[key] = groups[key] || [];
      groups[key].push({
        product: p._id,
        name: p.name,
        quantity: line.quantity,
        price: p.price
      });
    }

    const createdOrders = [];
    for (const sellerId of Object.keys(groups)) {
      const items = groups[sellerId];
      const totalAmount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
      const count = await Order.countDocuments();
      const orderCode = `ORD-${1001 + count}`;
      const order = await Order.create({
        orderCode,
        buyer: req.user._id,
        seller: sellerId,
        items,
        totalAmount,
        address,
        mobile
      });
      createdOrders.push(order);
    }

    cart.items = [];
    await cart.save();

    return res.status(201).json({ message: "Orders placed", orders: createdOrders });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

exports.getOrders = async (req, res) => {
  try {
    const filter = req.user.role === "SELLER" ? { seller: req.user._id } : { buyer: req.user._id };
    const orders = await Order.find(filter)
      .populate("buyer", "name email")
      .populate("seller", "name companyName companyAddress gstNumber email")
      .sort({ createdAt: -1 });
    return res.json(orders);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

exports.approveOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }
    if (order.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not your order" });
    }
    if (order.status === "APPROVED") {
      return res.status(400).json({ message: "Order is already approved" });
    }
    for (const item of order.items) {
      const product = await Product.findById(item.product);
      if (!product || product.stock < item.quantity) {
        return res.status(400).json({ message: `Insufficient stock for ${item.name}` });
      }
    }
    for (const item of order.items) {
      const product = await Product.findById(item.product);
      product.stock -= item.quantity;
      await product.save();
    }
    order.status = "APPROVED";
    await order.save();
    const populated = await Order.findById(order._id)
      .populate("buyer", "name email")
      .populate("seller", "name companyName companyAddress gstNumber email");
    return res.json(populated);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

exports.saveInvoice = async (req, res) => {
  try {
    const { incoterm, namedPlace, packing = 0, other = 0 } = req.body;
    if (!["EXW", "FOB"].includes(incoterm)) {
      return res.status(400).json({ message: "Incoterm must be EXW or FOB" });
    }
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }
    if (order.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not your order" });
    }
    const goods = order.items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const packingCharge = Number(packing) || 0;
    const otherCharge = Number(other) || 0;
    const suffix = order.orderCode ? order.orderCode.replace("ORD-", "") : order._id.toString().slice(-4);
    order.invoice = {
      incoterm,
      namedPlace: namedPlace || "",
      packing: packingCharge,
      other: otherCharge,
      invoiceTotal: goods + packingCharge + otherCharge,
      invoiceNumber: `INV-${new Date().getFullYear()}-${suffix}`,
      generatedDate: new Date()
    };
    await order.save();
    return res.json(order);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};
