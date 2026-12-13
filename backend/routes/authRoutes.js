
const express = require("express");

const {
  registerUser,
  loginUser,
  forgotPassword,
  resetPassword
} = require("../controllers/authController");

const {
  protect
} = require("../middleware/authMiddleware");

const router = express.Router();


// ==========================================
// AUTH ROUTES
// ==========================================

// Register
router.post("/register", registerUser);

// Login
router.post("/login", loginUser);

// Forgot password
router.post("/forgot-password", forgotPassword);

// Reset password
router.post("/reset-password", resetPassword);

// Current authenticated user
router.get("/me", protect, (req, res) => {
  res.json({
    message: "You are authenticated!",
    user: req.user
  });
});

module.exports = router;
