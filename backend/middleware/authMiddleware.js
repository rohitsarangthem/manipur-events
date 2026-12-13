
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const User = require("../models/User");

// ==========================================
// PROTECT ROUTES
// ==========================================

const protect = async (req, res, next) => {
  try {
    // Check JWT secret configuration
    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET is missing");

      return res.status(500).json({
        message: "Server configuration error."
      });
    }

    // Get Authorization header
    const authHeader = req.headers.authorization;

    if (
      !authHeader ||
      !authHeader.startsWith("Bearer ")
    ) {
      return res.status(401).json({
        message: "Not authorized. No token provided."
      });
    }

    // Extract token
    const token = authHeader.slice(7).trim();

    if (!token) {
      return res.status(401).json({
        message: "Not authorized. No token provided."
      });
    }

    // Verify JWT
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET,
      {
        algorithms: ["HS256"]
      }
    );

    // Validate user ID
    if (
      !decoded.userId ||
      !mongoose.Types.ObjectId.isValid(decoded.userId)
    ) {
      return res.status(401).json({
        message: "Invalid authentication token."
      });
    }

    // Fetch current user from MongoDB
    const user = await User.findById(decoded.userId)
      .select("_id name email role status");

    // Check whether user exists
    if (!user) {
      return res.status(401).json({
        message: "User account not found."
      });
    }

    // Check account status
    if (user.status !== "active") {
      return res.status(403).json({
        message: "Your account is inactive."
      });
    }

    // Attach verified database information
    req.user = {
      id: user._id,
      _id: user._id,
      userId: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status
    };

    next();

  } catch (error) {

    // Invalid or expired JWT
    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError" ||
      error.name === "NotBeforeError"
    ) {
      return res.status(401).json({
        message: "Not authorized. Invalid or expired token."
      });
    }

    console.error("Authentication error:", error);

    return res.status(500).json({
      message: "Authentication failed."
    });
  }
};


// ==========================================
// EXPORT MIDDLEWARE
// ==========================================

module.exports = {
  protect
};
