
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { GoogleLogin } from "@react-oauth/google";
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
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");

  // Redirect user based on account role
  const redirectUser = (user) => {
    if (user.role === "admin") {
      navigate("/admin", { replace: true });
    } else if (user.role === "organizer") {
      navigate("/organizer", { replace: true });
    } else {
      navigate("/account", { replace: true });
    }
  };

  // ==========================================
  // NORMAL EMAIL LOGIN
  // ==========================================

  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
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

      // Verify authenticated user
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

      // Save authentication details
      login(data.token, meData.user);

      redirectUser(meData.user);

    } catch (error) {
      console.error("Login error:", error);

      setError(
        error.message ||
        "Unable to connect to the server. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };


  // ==========================================
  // GOOGLE LOGIN
  // ==========================================

  const handleGoogleSuccess = async (credentialResponse) => {
    setError("");
    setGoogleLoading(true);

    try {
      if (!credentialResponse.credential) {
        throw new Error("Google authentication failed. Please try again.");
      }

      // Send Google credential to backend
      const response = await fetch(
        `${API_URL}/api/auth/google`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            credential: credentialResponse.credential,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Google Login failed."
        );
      }

      if (!data.token) {
        throw new Error("Authentication token was not received.");
      }

      // Verify user with backend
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

      // Save login details in AuthContext
      login(data.token, meData.user);

      // Redirect based on role
      redirectUser(meData.user);

    } catch (error) {
      console.error("Google Login error:", error);

      setError(
        error.message ||
        "Unable to log in with Google. Please try again."
      );

    } finally {
      setGoogleLoading(false);
    }
  };


  // ==========================================
  // GOOGLE LOGIN ERROR
  // ==========================================

  const handleGoogleError = () => {
    setError("Google Login was unsuccessful. Please try again.");
  };


  // ==========================================
  // PAGE UI
  // ==========================================

  return (
    <div className="login-page">

      {/* LEFT SIDE */}
      <div className="login-visual">
        <div className="login-visual-overlay"></div>

        <div className="login-brand">
          <Link to="/">Manipur Events</Link>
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

          <div className="login-header">
            <p className="login-label">WELCOME BACK</p>

            <h2>Sign in to your account</h2>

            <p>
              Access your tickets, events and bookings.
            </p>
          </div>


          {/* ERROR MESSAGE */}
          {error && (
            <p className="login-error" role="alert">
              {error}
            </p>
          )}


          {/* NORMAL LOGIN FORM */}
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


            {/* PASSWORD FIELD */}
            <div className="login-field">

              <div className="login-password-label">
                <label htmlFor="password">
                  Password
                </label>

                <Link to="/forgot-password">
                  Forgot password?
                </Link>
              </div>

              <div className="password-input-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() =>
                    setShowPassword((prev) => !prev)
                  }
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                  aria-pressed={showPassword}
                  title={
                    showPassword ? "Hide password" : "Show password"
                  }
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>

            </div>


            {/* REMEMBER ME */}
            <div className="login-options">
              <label className="remember-me">
                <input
                  type="checkbox"
                  name="remember"
                />

                <span>Remember me</span>
              </label>
            </div>


            {/* SIGN IN BUTTON */}
            <button
              type="submit"
              className="login-button"
              disabled={loading || googleLoading}
            >
              {loading ? "Signing In..." : "Sign In"}
            </button>

          </form>


          {/* DIVIDER */}
          <div className="login-divider">
            <span>OR</span>
          </div>


          {/* GOOGLE LOGIN */}
          <div className="google-login-wrapper">

            {googleLoading ? (
              <p className="google-login-loading">
                Signing in with Google...
              </p>
            ) : (
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={handleGoogleError}
                text="continue_with"
                shape="rectangular"
                theme="outline"
                size="large"
                width="100%"
              />
            )}

          </div>


          {/* SIGNUP LINK */}
          <div className="login-signup">
            <p>
              Don't have an account?{" "}
              <Link to="/signup">Sign Up</Link>
              {" "}or Visit{" "}
              <Link to="/">Home</Link>
            </p>
          </div>

        </div>
      </div>

    </div>
  );
}

export default Login;
