const User = require("../models/User");
const Order = require("../models/Order");

exports.getUsers = async (req, res) => {
  try {
    const users = await User.find({ role: { $ne: "ADMIN" } })
      .select("-password")
      .sort({ createdAt: -1 });
    return res.json(users);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

exports.getOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("buyer", "name email")
      .populate("seller", "name companyName")
      .sort({ createdAt: -1 });
    return res.json(orders);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

exports.approveSeller = async (req, res) => {
  try {
    const seller = await User.findOneAndUpdate(
      { _id: req.params.id, role: "SELLER" },
      { approved: true },
      { new: true }
    ).select("-password");
    if (!seller) {
      return res.status(404).json({ message: "Seller not found" });
    }
    return res.json({ message: "Seller approved", seller });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

exports.rejectSeller = async (req, res) => {
  try {
    const seller = await User.findOneAndDelete({ _id: req.params.id, role: "SELLER" });
    if (!seller) {
      return res.status(404).json({ message: "Seller not found" });
    }
    return res.json({ message: "Seller request rejected" });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};
