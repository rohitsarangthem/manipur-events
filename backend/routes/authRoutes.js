
const express = require("express");

const {
  registerUser,
  googleLogin,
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

// Register with email and password
router.post("/register", registerUser);

// Login with Google
router.post("/google", googleLogin);

// Login with email and password
router.post("/login", loginUser);

// Forgot password
router.post("/forgot-password", forgotPassword);

// Reset password
router.post("/reset-password", resetPassword);

// Get current authenticated user
router.get("/me", protect, (req, res) => {
  return res.status(200).json({
    message: "You are authenticated!",
    user: req.user
  });
});

module.exports = router;
