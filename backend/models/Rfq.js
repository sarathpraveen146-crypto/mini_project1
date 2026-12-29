const mongoose = require("mongoose");

const rfqSchema = new mongoose.Schema(
  {
    requester: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    productCategory: { type: String, required: true, trim: true },
    targetQuantity: { type: Number, required: true, min: 1 },
    incoterm: { type: String, enum: ["EXW", "FOB"], default: "FOB" },
    notes: { type: String, default: "", maxlength: 2000 }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Rfq", rfqSchema);
