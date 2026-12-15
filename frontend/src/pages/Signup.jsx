
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";

import "./Signup.css";

// Backend API URL
const API_URL = (
  import.meta.env.VITE_API_URL || ""
).replace(/\/$/, "");

function Signup() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Password visibility states
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [termsAccepted, setTermsAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ==========================================
  // REGISTER FUNCTION
  // ==========================================

  const handleSignup = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!API_URL) {
      setError("Backend API URL is not configured.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 8 || password.length > 72) {
      setError("Password must be between 8 and 72 characters.");
      return;
    }

    if (!termsAccepted) {
      setError("Please accept the Terms & Conditions.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed.");
      }

      setSuccess("Account created successfully! Redirecting to login...");

      setTimeout(() => {
        navigate("/login");
      }, 1500);

    } catch (error) {
      console.error("Signup error:", error);

      setError(
        error.message || "Unable to connect to the server. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signup-page">

      {/* LEFT VISUAL */}

      <div className="signup-visual">

        <div className="signup-brand">
          <Link to="/">
            Manipur Events
          </Link>
        </div>

        <div className="signup-visual-content">

          <p>
            YOUR NEXT EXPERIENCE STARTS HERE
          </p>

          <h1>
            Discover.
            <br />
            Book.
            <br />
            <span>Experience.</span>
          </h1>

          <p className="signup-visual-description">
            Create your account and discover concerts,
            festivals and unforgettable live experiences.
          </p>

        </div>

      </div>

      {/* SIGN UP FORM */}

      <div className="signup-form-container">

        <div className="signup-form-wrapper">

          {/* HEADER */}

          <div className="signup-header">

            <p className="signup-label">
              CREATE ACCOUNT
            </p>

            <h2>
              Create your account
            </h2>

            <p>
              Sign up to discover and book amazing events.
            </p>

          </div>

          {/* ERROR MESSAGE */}

          {error && (
            <p className="signup-error" role="alert">
              {error}
            </p>
          )}

          {/* SUCCESS MESSAGE */}

          {success && (
            <p className="signup-success" role="status">
              {success}
            </p>
          )}

          {/* FORM */}

          <form
            className="signup-form"
            onSubmit={handleSignup}
          >

            {/* FULL NAME */}

            <div className="signup-field">

              <label htmlFor="name">
                Full Name
              </label>

              <input
                type="text"
                id="name"
                name="name"
                placeholder="Enter your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={100}
                autoComplete="name"
                required
              />

            </div>

            {/* EMAIL */}

            <div className="signup-field">

              <label htmlFor="email">
                Email Address
              </label>

              <input
                type="email"
                id="email"
                name="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />

            </div>

            {/* PASSWORD */}

            <div className="signup-field">

              <label htmlFor="password">
                Password
              </label>

              <div className="password-input-wrapper">

                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  placeholder="Create a password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={8}
                  maxLength={72}
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>

              </div>

            </div>

            {/* CONFIRM PASSWORD */}

            <div className="signup-field">

              <label htmlFor="confirmPassword">
                Confirm Password
              </label>

              <div className="password-input-wrapper">

                <input
                  type={showConfirmPassword ? "text" : "password"}
                  id="confirmPassword"
                  name="confirmPassword"
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  minLength={8}
                  maxLength={72}
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() =>
                    setShowConfirmPassword((prev) => !prev)
                  }
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                  aria-pressed={showConfirmPassword}
                  title={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>

              </div>

            </div>

            {/* TERMS */}

            <label className="signup-terms">

              <input
                type="checkbox"
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
                required
              />

              <span>
                I agree to the Terms & Conditions
                and Privacy Policy.
              </span>

            </label>

            {/* BUTTON */}

            <button
              type="submit"
              className="signup-button"
              disabled={loading}
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>

          </form>

          {/* LOGIN */}

          <div className="signup-login">

            <p>
              Already have an account?

              <Link to="/login">
                Sign In
              </Link>
            </p>

          </div>

        </div>

      </div>

    </div>
  );
}

export default Signup;
