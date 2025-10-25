const mongoose = require("mongoose");

// =====================
// Show Schema
// =====================
const showSchema = new mongoose.Schema({
  hour: { type: Number, required: true, min: 1, max: 12 },   // 1-12
  minute: { type: Number, required: true, min: 0, max: 59 }, // 0-59
  period: { type: String, enum: ["AM", "PM"], required: true }, // AM/PM
  duration: { type: Number, default: 180 },  // Duration in minutes
  breakAfter: { type: Number, default: 0 },  // Break after show in minutes
  isActive: { type: Boolean, default: true }, // Show active/inactive
});

// =====================
// Screen Schema
// =====================
const screenSchema = new mongoose.Schema({
  screenNumber: { type: Number, required: true },
  shows: { type: [showSchema], default: [] },
  isActive: { type: Boolean, default: true }, // Screen active/inactive
});

// =====================
// Movie Schema
// =====================
const movieSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: "" },
    releaseDate: { type: Date },
    poster: { type: String, default: "" }, // Store direct URL (Cloudinary, S3, etc.)
    genres: { type: [String], default: [] },
    language: { type: String, default: "English" },
    price: { type: Number, default: 0 }, // Ticket price
    screens: { type: Number, default: 1 },
    screenDetails: { type: [screenSchema], default: [] },
    isActive: { type: Boolean, default: true }, // Movie active/inactive
  },
  { timestamps: true } // Adds createdAt, updatedAt
);

module.exports = mongoose.model("Movie", movieSchema);
