const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    orderCode: { type: String, default: "" },
    buyer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    items: [
      {
        product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
        name: { type: String, required: true },
        quantity: { type: Number, required: true, min: 1 },
        price: { type: Number, required: true }
      }
    ],
    totalAmount: { type: Number, required: true },
    address: { type: String, required: true },
    mobile: { type: String, required: true },
    status: {
      type: String,
      enum: ["PENDING", "APPROVED", "REJECTED"],
      default: "PENDING"
    },
    invoice: {
      incoterm: { type: String, enum: ["EXW", "FOB"] },
      namedPlace: { type: String, default: "" },
      packing: { type: Number, default: 0 },
      other: { type: Number, default: 0 },
      invoiceTotal: { type: Number, default: 0 },
      invoiceNumber: { type: String, default: "" },
      generatedDate: { type: Date }
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);
