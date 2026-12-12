const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
  try {
    // Check whether JWT secret is configured
    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET is missing");
      return res.status(500).json({
        message: "Server configuration error."
      });
    }

    // Get Authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Not authorized. No token provided."
      });
    }

    // Extract token
    const token = authHeader.split(" ")[1];

    // Verify JWT
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    // Check user ID inside token
    if (!decoded.userId) {
      return res.status(401).json({
        message: "Invalid authentication token."
      });
    }

    // Fetch the current user from MongoDB
    const user = await User.findById(decoded.userId)
      .select("_id name email role status");

    // Check whether user exists
    if (!user) {
      return res.status(401).json({
        message: "User account not found."
      });
    }

    // Check whether account is inactive
    if (user.status === "inactive") {
      return res.status(403).json({
        message: "Your account is inactive."
      });
    }

    // Use current database information, not JWT role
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
    if (error.name === "JsonWebTokenError" ||
        error.name === "TokenExpiredError") {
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

module.exports = {
  protect
};