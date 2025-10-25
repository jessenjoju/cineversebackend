// routes/productTypeRoutes.js
const express = require("express");
const router = express.Router();
const ProductType = require("../models/ProductType");

// ✅ Add new product type (with reactivation if deleted)
router.post("/", async (req, res) => {
  try {
    const { name } = req.body;

    // Check if type exists (case-insensitive)
    let existingType = await ProductType.findOne({
      name: new RegExp(`^${name}$`, "i")
    });

    if (existingType) {
      if (existingType.isDelete) {
        // If deleted, reactivate
        existingType.isDelete = false;
        await existingType.save();
        return res
          .status(200)
          .json({ message: "Type reactivated successfully", type: existingType });
      } else {
        // Already exists & active
        return res.status(400).json({ error: "Type already exists" });
      }
    }

    // Otherwise create new
    const newType = new ProductType({ name });
    await newType.save();
    res.status(201).json(newType);

  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ✅ Get all active product types
router.get("/", async (req, res) => {
  try {
    const types = await ProductType.find({ isDelete: false });
    res.json(types);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Soft delete product type
router.put("/:id/delete", async (req, res) => {
  try {
    const type = await ProductType.findByIdAndUpdate(
      req.params.id,
      { isDelete: true },
      { new: true }
    );
    if (!type) return res.status(404).json({ error: "Type not found" });
    res.json({ message: "Type deleted successfully", type });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
