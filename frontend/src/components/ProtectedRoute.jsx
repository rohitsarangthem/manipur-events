
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

function ProtectedRoute({ allowedRoles = [] }) {
  const { user, isAuthenticated, loading } = useAuth();
  const location = useLocation();

  // Wait until backend authentication is complete
  if (loading) {
    return (
      <div className="auth-loading">
        <p>Verifying your account...</p>
      </div>
    );
  }

  // Redirect users who are not logged in
  if (!isAuthenticated || !user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  // Check the user's role
  if (!allowedRoles.includes(user.role)) {
    if (user.role === "admin") {
      return <Navigate to="/admin" replace />;
    }

    if (user.role === "organizer") {
      return <Navigate to="/organizer" replace />;
    }

    if (user.role === "customer") {
      return <Navigate to="/account" replace />;
    }

    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
