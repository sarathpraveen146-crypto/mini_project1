const Rfq = require("../models/Rfq");

exports.createRfq = async (req, res) => {
  try {
    const { productCategory, targetQuantity, incoterm, notes } = req.body;
    if (!productCategory || !targetQuantity) {
      return res.status(400).json({ message: "Category and target quantity are required" });
    }
    const rfq = await Rfq.create({
      requester: req.user ? req.user._id : undefined,
      productCategory,
      targetQuantity: Number(targetQuantity),
      incoterm: incoterm === "EXW" ? "EXW" : "FOB",
      notes: notes || ""
    });
    return res.status(201).json(rfq);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

exports.getRfqs = async (req, res) => {
  try {
    const rfqs = await Rfq.find().sort({ createdAt: -1 }).limit(20);
    return res.json(rfqs);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};
