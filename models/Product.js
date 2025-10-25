// models/Product.js
const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    type: { type: mongoose.Schema.Types.ObjectId, ref: "ProductType", required: true },
    image: { type: String, required: true }, // store image filename or URL
    price: { type: Number, required: true },
    quantity: { type: Number, required: true },
    orders: { type: Number, default: 0 },
    isDelete: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);
