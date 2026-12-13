
import { useState } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import "./ResetPassword.css";

const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!token) {
      setError("Invalid or missing password reset link.");
      return;
    }

    if (password.length < 8 || password.length > 72) {
      setError("Password must be between 8 and 72 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      if (!API_URL) {
        throw new Error("Backend API URL is not configured.");
      }

      const response = await fetch(
        `${API_URL}/api/auth/reset-password`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            token,
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to reset password."
        );
      }

      setSuccess(data.message || "Password reset successfully!");

      setPassword("");
      setConfirmPassword("");

      setTimeout(() => {
        navigate("/login");
      }, 2500);

    } catch (err) {
      console.error("Reset password error:", err);
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="reset-password-page">
      <div className="reset-password-card">

        <Link to="/" className="reset-brand">
          Manipur Events
        </Link>

        <div className="reset-icon">🔒</div>

        <p className="reset-label">ACCOUNT SECURITY</p>

        <h1>Reset your password</h1>

        <p className="reset-description">
          Create a new password for your Manipur Events account.
        </p>

        {error && (
          <div className="reset-error">{error}</div>
        )}

        {success && (
          <div className="reset-success">{success}</div>
        )}

        {!success && (
          <form onSubmit={handleSubmit}>

            <div className="reset-field">
              <label htmlFor="new-password">
                New Password
              </label>

              <input
                type="password"
                id="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter new password"
                minLength={8}
                maxLength={72}
                required
              />
            </div>

            <div className="reset-field">
              <label htmlFor="confirm-new-password">
                Confirm New Password
              </label>

              <input
                type="password"
                id="confirm-new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
                minLength={8}
                maxLength={72}
                required
              />
            </div>

            <button
              type="submit"
              className="reset-submit"
              disabled={loading || !token}
            >
              {loading ? "Resetting Password..." : "Reset Password"}
            </button>

          </form>
        )}

        {success && (
          <Link to="/login" className="reset-back">
            Go to Sign In
          </Link>
        )}

        {!success && (
          <Link to="/login" className="reset-back">
            Back to Sign In
          </Link>
        )}

      </div>
    </div>
  );
}

export default ResetPassword;
