
import {
  Link,
  useLocation,
  useNavigate
} from "react-router-dom";

import { useAuth } from "../../context/AuthContext.jsx";

import "./CustomerSidebar.css";

function CustomerSidebar() {
  const location = useLocation();
  const navigate = useNavigate();

  const { user, logout } = useAuth();

  // ==========================================
  // LOGOUT FUNCTION
  // ==========================================

  const handleLogout = () => {
    logout();

    navigate("/login", {
      replace: true
    });
  };

  // Get logged-in user information
  const userName = user?.name || "Customer";

  return (
    <aside className="customer-sidebar">

      {/* LOGO */}

      <div className="customer-logo">
        <Link to="/">
          Manipur Events
        </Link>
      </div>

      {/* USER */}

      <div className="customer-sidebar-user">

        <div className="customer-avatar">
          {userName.charAt(0).toUpperCase()}
        </div>

        <div>
          <strong>
            {userName}
          </strong>

          <span>
            Customer
          </span>
        </div>

      </div>

      {/* NAVIGATION */}

      <nav className="customer-nav">

        <p className="customer-nav-label">
          MENU
        </p>

        <Link
          to="/account"
          className={`customer-nav-link ${
            location.pathname === "/account" ? "active" : ""
          }`}
        >
          <span>▦</span>
          Overview
        </Link>

        <Link
          to="/account/tickets"
          className={`customer-nav-link ${
            location.pathname === "/account/tickets" ? "active" : ""
          }`}
        >
          <span>🎟</span>
          My Tickets
        </Link>

        <Link
          to="/account/orders"
          className={`customer-nav-link ${
            location.pathname === "/account/orders" ? "active" : ""
          }`}
        >
          <span>▤</span>
          My Orders
        </Link>

        <p className="customer-nav-label customer-nav-label-settings">
          ACCOUNT
        </p>

        <Link
          to="/account/profile"
          className={`customer-nav-link ${
            location.pathname === "/account/profile" ? "active" : ""
          }`}
        >
          <span>◯</span>
          Profile
        </Link>

        <Link
          to="/"
          className="customer-nav-link"
        >
          <span>←</span>
          Back to Website
        </Link>

      </nav>

      {/* LOGOUT */}

      <button
        type="button"
        className="customer-logout"
        onClick={handleLogout}
      >
        <span>↪</span>
        Logout
      </button>

    </aside>
  );
}

export default CustomerSidebar;
