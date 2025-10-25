const mongoose = require("mongoose");

const showSchema = new mongoose.Schema({
  movie: { type: mongoose.Schema.Types.ObjectId, ref: "Movie", required: true },
  theatre: { type: mongoose.Schema.Types.ObjectId, ref: "Theatre", required: true },
  screenName: { type: String, required: true },

  // Array of timings (each show in a day)
  showTimes: [
    {
      type: {
        type: String,
        enum: ["FN", "AN", "Custom"], // Forenoon / Afternoon / Custom
        default: "Custom",
      },
      time: { type: Date, required: true }, // exact timing
    },
  ],

  availableSeats: {
    gold: { type: Number, default: 50 },
    silver: { type: Number, default: 50 },
    premium: { type: Number, default: 20 },
  },
  bookedSeats: { type: Number, default: 0 },
});

// ✅ Validation: min 2 and max 7 shows per day
showSchema.pre("save", function (next) {
  if (this.showTimes.length < 2) {
    return next(new Error("A movie must have at least 2 shows per day."));
  }
  if (this.showTimes.length > 7) {
    return next(new Error("A movie cannot have more than 7 shows per day."));
  }
  next();
});

module.exports = mongoose.model("Show", showSchema);
