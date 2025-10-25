const express = require("express");
const router = express.Router();
const Show = require("../models/Show");

// Add Show
router.post("/add", async (req, res) => {
  try {
    const { movie, theatre, screenName, shows } = req.body;

    if (!shows || shows.length < 2) {
      return res.status(400).json({ error: "At least 2 shows are required" });
    }
    if (shows.length > 7) {
      return res.status(400).json({ error: "Maximum 7 shows per day allowed" });
    }

    // Save multiple shows
    const savedShows = [];
    for (let s of shows) {
      const newShow = new Show({
        movie,
        theatre,
        screenName,
        showTime: s.showTime,
        availableSeats: s.availableSeats || { gold: 50, silver: 100, premium: 20 }
      });
      await newShow.save();
      savedShows.push(newShow);
    }

    res.status(201).json({ message: "✅ Shows scheduled", shows: savedShows });
  } catch (err) {
    console.error("❌ Error adding shows:", err);
    res.status(500).json({ error: err.message });
  }
});


// Get All Shows
router.get("/", async (req, res) => {
  const shows = await Show.find().populate("movie theatre");
  res.json(shows);
});
router.get("/movie/:movieId", async (req, res) => {
  try {
    const shows = await Show.find({ movie: req.params.movieId });
    res.json(shows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


module.exports = router;
