
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { OAuth2Client } = require("google-auth-library");

const emailjsModule = require("@emailjs/nodejs");
const emailjs = emailjsModule.default || emailjsModule;

const User = require("../models/User");

// Google OAuth client
const googleClient = new OAuth2Client(
  process.env.GOOGLE_CLIENT_ID
);


// ==========================================
// HELPER: GENERATE JWT TOKEN
// ==========================================

const generateToken = (userId) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured.");
  }

  return jwt.sign(
    {
      userId
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "7d",
      algorithm: "HS256"
    }
  );
};


// ==========================================
// HELPER: FORMAT USER RESPONSE
// ==========================================

const formatUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role
});


// ==========================================
// REGISTER USER
// ==========================================

const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !name.trim() ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: "Name, email and password are required."
      });
    }

    const normalizedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (normalizedName.length > 100) {
      return res.status(400).json({
        message: "Name is too long."
      });
    }

    if (
      normalizedEmail.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    ) {
      return res.status(400).json({
        message: "Please provide a valid email address."
      });
    }

    if (password.length < 8 || password.length > 72) {
      return res.status(400).json({
        message: "Password must be between 8 and 72 characters."
      });
    }

    // Check whether the user already exists
    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(409).json({
        message: "User already exists."
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create customer account
    const user = await User.create({
      name: normalizedName,
      email: normalizedEmail,
      password: hashedPassword,
      role: "customer",
      status: "active"
    });

    return res.status(201).json({
      message: "Account created successfully. You can now log in.",
      user: formatUser(user)
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "User already exists."
      });
    }

    console.error("Registration error:", error);

    return res.status(500).json({
      message: "Server error."
    });
  }
};


// ==========================================
// GOOGLE LOGIN
// ==========================================

const googleLogin = async (req, res) => {
  try {
    const { credential } = req.body;

    if (
      typeof credential !== "string" ||
      !credential.trim()
    ) {
      return res.status(400).json({
        message: "Google credential is required."
      });
    }

    if (!process.env.GOOGLE_CLIENT_ID) {
      console.error("GOOGLE_CLIENT_ID is missing.");

      return res.status(500).json({
        message: "Google Login is not configured."
      });
    }

    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET is missing.");

      return res.status(500).json({
        message: "Server configuration error."
      });
    }

    // Verify Google ID token
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID
    });

    const payload = ticket.getPayload();

    if (
      !payload ||
      !payload.sub ||
      !payload.email ||
      payload.email_verified !== true
    ) {
      return res.status(401).json({
        message: "Unable to verify your Google account."
      });
    }

    const googleId = payload.sub;
    const normalizedEmail = payload.email.trim().toLowerCase();

    const googleName =
      payload.name ||
      normalizedEmail.split("@")[0];

    const profileImage = payload.picture || "";

    // First, look for an existing Google account
    let user = await User.findOne({
      googleId
    });

    // If no Google account exists, check the email
    if (!user) {
      user = await User.findOne({
        email: normalizedEmail
      });

      if (user) {
        // Do not link an email already connected to another Google account
        if (
          user.googleId &&
          user.googleId !== googleId
        ) {
          return res.status(409).json({
            message: "This email is already connected to another Google account."
          });
        }

        // Connect Google account to existing account
        user.googleId = googleId;

        if (!user.profileImage && profileImage) {
          user.profileImage = profileImage;
        }

        await user.save();

      } else {
        // Create a new customer account
        const randomPassword = crypto
          .randomBytes(32)
          .toString("hex");

        const hashedPassword = await bcrypt.hash(
          randomPassword,
          10
        );

        user = await User.create({
          name: googleName,
          email: normalizedEmail,
          password: hashedPassword,
          googleId,
          profileImage,
          role: "customer",
          status: "active"
        });
      }
    }

    // Check account status
    if (user.status === "inactive") {
      return res.status(403).json({
        message: "Your account is inactive."
      });
    }

    // Generate application JWT
    const token = generateToken(user._id);

    return res.status(200).json({
      message: "Google Login successful.",
      token,
      user: formatUser(user)
    });

  } catch (error) {
    // Invalid or expired Google token
    if (
      error.name === "OAuth2ClientError" ||
      error.message?.includes("Wrong number of segments") ||
      error.message?.includes("Invalid token")
    ) {
      return res.status(401).json({
        message: "Invalid or expired Google credential."
      });
    }

    console.error("Google Login error:", error);

    return res.status(500).json({
      message: "Unable to log in with Google. Please try again."
    });
  }
};


// ==========================================
// LOGIN USER
// ==========================================

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: "Email and password are required."
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Password is select:false in the User schema,
    // so explicitly include it for password comparison.
    const user = await User.findOne({
      email: normalizedEmail
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password."
      });
    }

    if (user.status === "inactive") {
      return res.status(403).json({
        message: "Your account is inactive."
      });
    }

    // Verify password
    const isPasswordCorrect = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordCorrect) {
      return res.status(401).json({
        message: "Invalid email or password."
      });
    }

    // Generate JWT
    const token = generateToken(user._id);

    return res.status(200).json({
      message: "Login successful.",
      token,
      user: formatUser(user)
    });

  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      message: "Server error."
    });
  }
};


// ==========================================
// FORGOT PASSWORD
// ==========================================

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (
      typeof email !== "string" ||
      !email.trim() ||
      email.trim().length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
      return res.status(400).json({
        message: "Please provide a valid email address."
      });
    }

    const {
      EMAILJS_SERVICE_ID,
      EMAILJS_TEMPLATE_ID,
      EMAILJS_PUBLIC_KEY,
      EMAILJS_PRIVATE_KEY,
      FRONTEND_URL
    } = process.env;

    if (
      !EMAILJS_SERVICE_ID ||
      !EMAILJS_TEMPLATE_ID ||
      !EMAILJS_PUBLIC_KEY ||
      !EMAILJS_PRIVATE_KEY ||
      !FRONTEND_URL
    ) {
      console.error(
        "Password reset environment variables are missing."
      );

      return res.status(500).json({
        message: "Password reset service is not configured."
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: normalizedEmail
    });

    const successMessage =
      "If an account exists with this email, a password reset link will be sent.";

    if (!user) {
      return res.status(200).json({
        message: successMessage
      });
    }

    // Generate secure reset token
    const resetToken = crypto
      .randomBytes(32)
      .toString("hex");

    const hashedToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    user.resetPasswordToken = hashedToken;

    // Token expires after 15 minutes
    user.resetPasswordExpires = new Date(
      Date.now() + 15 * 60 * 1000
    );

    await user.save();

    const frontendUrl = FRONTEND_URL.replace(/\/$/, "");

    const resetLink =
      `${frontendUrl}/reset-password?token=${encodeURIComponent(resetToken)}`;

    // Send password reset email
    try {
      await emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        {
          to_email: user.email,
          to_name: user.name,
          reset_link: resetLink
        },
        {
          publicKey: EMAILJS_PUBLIC_KEY,
          privateKey: EMAILJS_PRIVATE_KEY
        }
      );

    } catch (emailError) {
      user.resetPasswordToken = null;
      user.resetPasswordExpires = null;

      await user.save();

      console.error(
        "Password reset email failed:",
        emailError.text || emailError.message || emailError
      );

      return res.status(500).json({
        message: "Unable to send password reset email. Please try again later."
      });
    }

    return res.status(200).json({
      message: successMessage
    });

  } catch (error) {
    console.error("Forgot password error:", error);

    return res.status(500).json({
      message: "Server error. Please try again later."
    });
  }
};


// ==========================================
// RESET PASSWORD
// ==========================================

const resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;

    if (
      typeof token !== "string" ||
      !/^[a-f0-9]{64}$/i.test(token)
    ) {
      return res.status(400).json({
        message: "Invalid or expired password reset link."
      });
    }

    if (
      typeof password !== "string" ||
      password.length < 8 ||
      password.length > 72
    ) {
      return res.status(400).json({
        message: "Password must be between 8 and 72 characters."
      });
    }

    // Hash reset token
    const hashedToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    // Find account with valid reset token
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: {
        $gt: new Date()
      }
    }).select(
      "+resetPasswordToken +resetPasswordExpires"
    );

    if (!user) {
      return res.status(400).json({
        message: "Invalid or expired password reset link."
      });
    }

    // Update password
    user.password = await bcrypt.hash(password, 10);

    // Invalidate reset token
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;

    await user.save();

    return res.status(200).json({
      message: "Your password has been reset successfully. You can now log in."
    });

  } catch (error) {
    console.error("Reset password error:", error);

    return res.status(500).json({
      message: "Unable to reset password. Please try again."
    });
  }
};


// ==========================================
// EXPORT CONTROLLERS
// ==========================================

module.exports = {
  registerUser,
  googleLogin,
  loginUser,
  forgotPassword,
  resetPassword
};