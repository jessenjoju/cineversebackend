const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true },
    password: { type: String }, // optional if signed in with Google
    googleId: { type: String, unique: true, sparse: true } // only for Google users
});

module.exports = mongoose.model("User", userSchema);
