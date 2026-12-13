
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

import "./Login.css";

// Backend API URL
const API_URL = (
  import.meta.env.VITE_API_URL || ""
).replace(/\/$/, "");

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ==========================================
  // LOGIN FUNCTION
  // ==========================================

  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      // ==========================================
      // LOGIN REQUEST
      // ==========================================

      const response = await fetch(
        `${API_URL}/api/auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: email.trim(),
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed.");
      }

      if (!data.token) {
        throw new Error("Authentication token was not received.");
      }

      // ==========================================
      // VERIFY USER WITH BACKEND
      // ==========================================

      const meResponse = await fetch(
        `${API_URL}/api/auth/me`,
        {
          headers: {
            Authorization: `Bearer ${data.token}`,
          },
        }
      );

      const meData = await meResponse.json();

      if (!meResponse.ok) {
        throw new Error(
          meData.message || "Account verification failed."
        );
      }

      if (!meData.user || !meData.user.role) {
        throw new Error("Unable to verify your account role.");
      }

      // ==========================================
      // SAVE AUTHENTICATION
      // ==========================================

      login(data.token, meData.user);

      // ==========================================
      // REDIRECT BASED ON DATABASE ROLE
      // ==========================================

      if (meData.user.role === "admin") {
        navigate("/admin", { replace: true });
      } else if (meData.user.role === "organizer") {
        navigate("/organizer", { replace: true });
      } else {
        navigate("/account", { replace: true });
      }

    } catch (error) {
      console.error("Login error:", error);

      setError(
        error.message || "Unable to connect to the server. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">

      {/* LEFT SIDE */}

      <div className="login-visual">

        <div className="login-visual-overlay"></div>

        <div className="login-brand">
          <Link to="/">
            Manipur Events
          </Link>
        </div>

        <div className="login-visual-content">

          <p>YOUR NEXT EXPERIENCE AWAITS</p>

          <h1>
            Discover.
            <br />
            Book.
            <br />
            <span>Experience.</span>
          </h1>

          <p className="login-visual-description">
            Discover amazing concerts, live performances and
            unforgettable music experiences.
          </p>

        </div>

      </div>

      {/* RIGHT SIDE */}

      <div className="login-form-container">

        <div className="login-form-wrapper">

          {/* HEADER */}

          <div className="login-header">

            <p className="login-label">
              WELCOME BACK
            </p>

            <h2>
              Sign in to your account
            </h2>

            <p>
              Access your tickets, events and bookings.
            </p>

          </div>

          {/* ERROR MESSAGE */}

          {error && (
            <p className="login-error">
              {error}
            </p>
          )}

          {/* LOGIN FORM */}

          <form
            className="login-form"
            onSubmit={handleLogin}
          >

            <div className="login-field">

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
                required
              />

            </div>

            <div className="login-field">

              <div className="login-password-label">

                <label htmlFor="password">
                  Password
                </label>

                <Link to="/forgot-password">
                  Forgot password?
                </Link>

              </div>

              <input
                type="password"
                id="password"
                name="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

            </div>

            <div className="login-options">

              <label className="remember-me">

                <input
                  type="checkbox"
                  name="remember"
                />

                <span>
                  Remember me
                </span>

              </label>

            </div>

            {/* <button
              type="submit"
              className="login-button"
              disabled={loading}
            >
              {loading ? "Signing In..." : "Sign In"}
            </button> */}


            <button
              type="submit"
              className="login-button"
              disabled={loading}
            >
              {loading ? "Signing In..." : "Sign In"}
            </button>

          </form>

          {/* DIVIDER */}

          <div className="login-divider">
            <span>OR</span>
          </div>

          {/* GOOGLE LOGIN */}

          <button
            type="button"
            className="google-login"
          >

            <span className="google-icon">
              G
            </span>

            Continue with Google

          </button>

          {/* SIGN UP */}

          <div className="login-signup">

            <p>
              Don't have an account?
              <Link to="/signup">
                Sign Up
              </Link> or Visit
              <Link to="/">
                Home
              </Link>
            </p>

          </div>

        </div>

      </div>

    </div>
  );
}

export default Login;
