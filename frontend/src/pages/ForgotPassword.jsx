
import { useState } from "react";
import { Link } from "react-router-dom";
import "./ForgotPassword.css";

const API_URL = (
  import.meta.env.VITE_API_URL || ""
).replace(/\/$/, "");

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");
    setLoading(true);

    try {
      if (!API_URL) {
        throw new Error("Backend API URL is not configured.");
      }

      const response = await fetch(
        `${API_URL}/api/auth/forgot-password`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: email.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to process your request."
        );
      }

      setMessage(data.message);
      setEmail("");

    } catch (err) {
      console.error("Forgot password error:", err);

      setError(
        err.message || "Something went wrong. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="forgot-password-page">

      <div className="forgot-password-card">

        <Link to="/" className="forgot-brand">
          Manipur Events
        </Link>

        <div className="forgot-icon">
          <span>✉</span>
        </div>

        <p className="forgot-label">
          ACCOUNT RECOVERY
        </p>

        <h1>Forgot your password?</h1>

        <p className="forgot-description">
          Enter your registered email address. We'll send
          you a link to reset your password.
        </p>

        {message && (
          <div className="forgot-success">
            {message}
          </div>
        )}

        {error && (
          <div className="forgot-error">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>

          <div className="forgot-field">
            <label htmlFor="forgot-email">
              Email Address
            </label>

            <input
              type="email"
              id="forgot-email"
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="forgot-submit"
            disabled={loading}
          >
            {loading ? "Sending..." : "Send Reset Link"}
          </button>

        </form>

        <Link to="/login" className="forgot-back">
          ← Back to Sign In
        </Link>

      </div>

    </div>
  );
}

export default ForgotPassword;
