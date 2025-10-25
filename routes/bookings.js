const express = require("express");
const router = express.Router();
const Movie = require("../models/Movie");
const Booking = require("../models/Booking");

// Book a ticket
router.post("/", async (req, res) => {
  try {
    const { userId, movieId, showId, seats } = req.body;

    // Validate required fields
    if (!userId || !movieId || !showId || !seats || !Array.isArray(seats) || seats.length === 0) {
      return res.status(400).json({ success: false, error: "Missing or invalid fields" });
    }

    // Save booking
    const booking = new Booking({
      userId,
      movieId,
      showId,
      seats,
      createdAt: new Date(),
    });

    await booking.save();

    // Reduce available seats in the movie's show
    await Movie.updateOne(
      { _id: movieId, "screenDetails.shows._id": showId },
      { $inc: { "screenDetails.$.shows.$[show].availableSeats": -seats.length } },
      { arrayFilters: [{ "show._id": showId }] }
    );

    res.status(201).json({ success: true, booking });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get all booked seats for a show
router.get("/show/:showId", async (req, res) => {
  try {
    const booked = await Booking.find({ showId: req.params.showId });
    const seats = booked.flatMap(b => b.seats); // flatten arrays
    res.json(seats);
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
