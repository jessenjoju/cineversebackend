// models/ProductType.js
const mongoose = require("mongoose");

const productTypeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    minlength: 3,
    maxlength: 10,
    unique: true
  },
  isDelete: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

module.exports = mongoose.model("ProductType", productTypeSchema);
