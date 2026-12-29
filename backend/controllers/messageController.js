const Message = require("../models/Message");
const Order = require("../models/Order");

exports.getMessages = async (req, res) => {
  try {
    const order = await Order.findById(req.params.orderId);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }
    const userId = req.user._id.toString();
    if (order.buyer.toString() !== userId && order.seller.toString() !== userId) {
      return res.status(403).json({ message: "Access denied" });
    }
    const messages = await Message.find({ order: req.params.orderId })
      .populate("sender", "name companyName")
      .sort({ createdAt: 1 });
    return res.json(messages);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

exports.sendMessage = async (req, res) => {
  try {
    const { orderId, body } = req.body;
    if (!orderId || !body || !body.trim()) {
      return res.status(400).json({ message: "Order ID and message body are required" });
    }
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }
    const userId = req.user._id.toString();
    if (order.buyer.toString() !== userId && order.seller.toString() !== userId) {
      return res.status(403).json({ message: "Access denied" });
    }
    const msg = await Message.create({
      order: orderId,
      sender: req.user._id,
      senderRole: req.user.role,
      body: body.trim()
    });
    const populated = await msg.populate("sender", "name companyName");
    return res.status(201).json(populated);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};
