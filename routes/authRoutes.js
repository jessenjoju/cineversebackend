const express = require("express");
const bcrypt = require("bcryptjs");
const sgMail = require("@sendgrid/mail");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");   // 🔥 added
const User = require("../models/User");
const Token = require("../models/Token");

const router = express.Router();
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

const ADMIN_EMAIL = "admin@gmail.com";
const ADMIN_PASSWORD = "admin";

// Email validation
const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

// Password validation
const isValidPassword = (password) =>
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/.test(password);

// 📌 Signup
router.post("/signup", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ message: "Email and password required" });
  if (!isValidEmail(email))
    return res.status(400).json({ message: "Invalid email format" });
  if (!isValidPassword(password))
    return res.status(400).json({ message: "Weak password" });

  const existingUser = await User.findOne({ email });
  if (existingUser)
    return res.status(400).json({ message: "Email already registered" });

  const hashedPassword = await bcrypt.hash(password, 10);
  await new User({ email, password: hashedPassword }).save();

  const msg = {
    to: email,
    from: process.env.SENDER_EMAIL,
    subject: "Signup Successful - Cineverse",
    html: `<h2>Welcome to Cineverse!</h2><p>Your signup was successful!</p>`,
  };

  try {
    await sgMail.send(msg);
  } catch (error) {
    console.error(error.response?.body || error.message);
  }

  res.json({ message: "Signup successful" });
});

// 📌 Login
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  // 🔥 Admin login
  if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
    const token = jwt.sign(
      { role: "admin", email },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );
    return res.json({ role: "admin", token });
  }

  // 🔥 User login
  const user = await User.findOne({ email });
  if (!user) return res.status(400).json({ message: "Invalid credentials" });

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

  const token = jwt.sign(
    { role: "user", email },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );

  res.json({ role: "user", token });
});

// 📌 Forgot Password
router.post("/forgot-password", async (req, res) => {
  const { email } = req.body;

  const user = await User.findOne({ email });
  if (!user) return res.status(400).json({ message: "User not found" });

  let token = await Token.findOne({ userId: user._id });
  if (token) await token.deleteOne();

  const resetToken = crypto.randomBytes(32).toString("hex");
  const hashedToken = await bcrypt.hash(resetToken, 10);

  await new Token({ userId: user._id, token: hashedToken }).save();

  const resetLink = `http://localhost:3000/reset-password/${resetToken}?id=${user._id}`;

  const msg = {
    to: email,
    from: process.env.SENDER_EMAIL,
    subject: "Password Reset - Cineverse",
    html: `<p>Click <a href="${resetLink}">here</a> to reset your password.</p>`,
  };

  try {
    await sgMail.send(msg);
    res.json({ message: "Password reset link sent to your email" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error sending email" });
  }
});

// 📌 Reset Password
router.post("/reset-password/:token", async (req, res) => {
  const { token } = req.params;
  const { id } = req.query;
  const { password } = req.body;

  if (!isValidPassword(password))
    return res.status(400).json({ message: "Weak password" });

  const passwordResetToken = await Token.findOne({ userId: id });
  if (!passwordResetToken)
    return res.status(400).json({ message: "Invalid or expired token" });

  const isValid = await bcrypt.compare(token, passwordResetToken.token);
  if (!isValid)
    return res.status(400).json({ message: "Invalid or expired token" });

  const hashedPassword = await bcrypt.hash(password, 10);
  await User.updateOne({ _id: id }, { $set: { password: hashedPassword } });

  await passwordResetToken.deleteOne();

  res.json({ message: "Password reset successful" });
});

module.exports = router;
