const express = require("express");
const router = express.Router();
const Movie = require("../models/Movie");

// =====================
// GET /api/movies - Get all movies
// =====================
router.get("/", async (req, res) => {
  try {
    const movies = await Movie.find().sort({ createdAt: -1 });
    res.json({
      success: true,
      movies,
      count: movies.length
    });
  } catch (error) {
    console.error("❌ Error fetching movies:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch movies"
    });
  }
});

// =====================
// GET /api/movies/active - Get only active movies
// =====================
router.get("/active", async (req, res) => {
  try {
    const activeMovies = await Movie.find({ isActive: true }).sort({ createdAt: -1 });
    res.json(activeMovies);
  } catch (error) {
    console.error("❌ Error fetching active movies:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch active movies"
    });
  }
});

// =====================
// GET /api/movies/:id - Get specific movie with screen details
// =====================
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const movie = await Movie.findById(id);
    
    if (!movie) {
      return res.status(404).json({
        success: false,
        error: "Movie not found"
      });
    }

    res.json({
      success: true,
      movie
    });
  } catch (error) {
    console.error("❌ Error fetching movie:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch movie details"
    });
  }
});

// =====================
// POST /api/movies - Create new movie (Admin only)
// =====================
router.post("/", async (req, res) => {
  try {
    const {
      title,
      description,
      releaseDate,
      poster,
      genres,
      language,
      price,
      screens,
      screenDetails,
      isActive
    } = req.body;

    // Validate required fields
    if (!title) {
      return res.status(400).json({
        success: false,
        error: "Movie title is required"
      });
    }

    const newMovie = new Movie({
      title,
      description,
      releaseDate,
      poster,
      genres,
      language,
      price,
      screens,
      screenDetails,
      isActive
    });

    const savedMovie = await newMovie.save();
    
    res.status(201).json({
      success: true,
      message: "Movie created successfully",
      movie: savedMovie
    });
  } catch (error) {
    console.error("❌ Error creating movie:", error);
    res.status(500).json({
      success: false,
      error: "Failed to create movie"
    });
  }
});

// =====================
// PUT /api/movies/:id - Update movie (Admin only)
// =====================
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const updatedMovie = await Movie.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!updatedMovie) {
      return res.status(404).json({
        success: false,
        error: "Movie not found"
      });
    }

    res.json({
      success: true,
      message: "Movie updated successfully",
      movie: updatedMovie
    });
  } catch (error) {
    console.error("❌ Error updating movie:", error);
    res.status(500).json({
      success: false,
      error: "Failed to update movie"
    });
  }
});

// =====================
// DELETE /api/movies/:id - Delete movie (Admin only)
// =====================
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    
    const deletedMovie = await Movie.findByIdAndDelete(id);
    
    if (!deletedMovie) {
      return res.status(404).json({
        success: false,
        error: "Movie not found"
      });
    }

    res.json({
      success: true,
      message: "Movie deleted successfully"
    });
  } catch (error) {
    console.error("❌ Error deleting movie:", error);
    res.status(500).json({
      success: false,
      error: "Failed to delete movie"
    });
  }
});

// =====================
// PUT /api/movies/:id/toggle-status - Toggle movie active status
// =====================
router.put("/:id/toggle-status", async (req, res) => {
  try {
    const { id } = req.params;
    
    const movie = await Movie.findById(id);
    if (!movie) {
      return res.status(404).json({
        success: false,
        error: "Movie not found"
      });
    }

    movie.isActive = !movie.isActive;
    await movie.save();

    res.json({
      success: true,
      message: `Movie ${movie.isActive ? 'activated' : 'deactivated'} successfully`,
      movie
    });
  } catch (error) {
    console.error("❌ Error toggling movie status:", error);
    res.status(500).json({
      success: false,
      error: "Failed to toggle movie status"
    });
  }
});

// =====================
// GET /api/movies/:id/shows - Get all shows for a specific movie
// =====================
router.get("/:id/shows", async (req, res) => {
  try {
    const { id } = req.params;
    
    const movie = await Movie.findById(id);
    if (!movie) {
      return res.status(404).json({
        success: false,
        error: "Movie not found"
      });
    }

    // Extract all shows from all screens
    const allShows = [];
    movie.screenDetails.forEach(screen => {
      if (screen.isActive) {
        screen.shows.forEach(show => {
          if (show.isActive) {
            allShows.push({
              ...show.toObject(),
              screenNumber: screen.screenNumber
            });
          }
        });
      }
    });

    res.json({
      success: true,
      movieTitle: movie.title,
      shows: allShows
    });
  } catch (error) {
    console.error("❌ Error fetching movie shows:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch movie shows"
    });
  }
});

module.exports = router;