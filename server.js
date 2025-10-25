const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const session = require("express-session");
const passport = require("passport");
require("dotenv").config();
const path = require("path"); // For serving static files

// Route Imports
const authRoutes = require("./routes/authRoutes");
const googleAuthRoutes = require("./routes/googleAuthRoutes");
const movieRoutes = require("./routes/movies");
const showRoutes = require("./routes/showRoutes");
const productRoutes = require("./routes/productRoutes");
const productTypeRoutes = require("./routes/typeRoutes");
const bookingRoutes = require("./routes/bookings");

const app = express();

// =======================
// Middleware Setup
// =======================
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  cors({
    origin: "http://localhost:3000", // frontend origin
    credentials: true,
  })
);

app.use(
  session({
    secret: process.env.JWT_SECRET || "secret",
    resave: false,
    saveUninitialized: false,
  })
);

app.use(passport.initialize());
app.use(passport.session());

// =======================
// MongoDB Connection
// =======================
mongoose
  .connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

// =======================
// Static File Access
// =======================
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// =======================
// Route Setup
// =======================
app.use("/api/auth", authRoutes);
app.use("/api/auth/google", googleAuthRoutes);
app.use("/api/movies", movieRoutes);
app.use("/api/shows", showRoutes);
app.use("/api/products", productRoutes);
app.use("/api/types", productTypeRoutes);
app.use("/api/movies", require("./routes/movies"));
app.use("/api/bookings", bookingRoutes);

// =======================
// Server Start
// =======================
const PORT = process.env.PORT || 5000;
app.listen(PORT, () =>
  console.log(`🚀 Server running on http://localhost:${PORT}`)
);
