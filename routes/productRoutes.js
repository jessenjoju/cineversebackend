// routes/productRoutes.js
const express = require("express");
const router = express.Router();
const Product = require("../models/Product");
const multer = require("multer");
const path = require("path");

// Configure Multer storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/"); // Folder to save images
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname)); // Unique file name
  },
});

const upload = multer({ storage });

// -------------------- ROUTES -------------------- //

// Add product with image upload
router.post("/", upload.single("image"), async (req, res) => {
  try {
    const { name, type, price, quantity } = req.body;
    const image = req.file ? req.file.filename : null;

    if (!image) return res.status(400).json({ error: "Image is required" });

    const newProduct = new Product({ name, type, price, quantity, image });
    await newProduct.save();

    res.status(201).json(newProduct);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get all active products
router.get("/", async (req, res) => {
  const products = await Product.find({ isDelete: false }).populate("type");
  res.json(products);
});

// Update product (partial or full)
router.put("/:id", upload.single("image"), async (req, res) => {
  try {
    const updatedData = { ...req.body };
    if (req.file) updatedData.image = req.file.filename;

    const updated = await Product.findByIdAndUpdate(req.params.id, updatedData, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Soft delete product
router.put("/:id/delete", async (req, res) => {
  try {
    const deleted = await Product.findByIdAndUpdate(req.params.id, { isDelete: true }, { new: true });
    res.json(deleted);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Increment orders when product sold
router.put("/:id/order", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: "Product not found" });

    product.orders += 1;
    product.quantity = product.quantity > 0 ? product.quantity - 1 : 0;
    await product.save();

    res.json(product);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
