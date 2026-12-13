
import { Routes, Route, Navigate } from "react-router-dom";

// =========================================
// COMPONENTS
// =========================================

import Navbar from "./components/Navbar/Navbar";
import HeroSection from "./components/HeroSection/HeroSection";
import LatestEvents from "./components/LatestEvents/LatestEvents";
import MusicGenres from "./components/MusicGenres/MusicGenres";
import PopularArtists from "./components/PopularArtists/PopularArtists";
import UpcomingEvents from "./components/UpcomingEvents/UpcomingEvents";
import WhyBookWithUs from "./components/WhyBookWithUs/WhyBookWithUs";
import Footer from "./components/Footer/Footer";
import ScrollToTop from "./components/ScrollToTop";
import ProtectedRoute from "./components/ProtectedRoute.jsx";

// =========================================
// PUBLIC PAGES
// =========================================

import Category from "./pages/Category";
import Events from "./pages/Events";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Contact from "./pages/Contact.jsx";
import PublicEvent from "./pages/PublicEvent.jsx";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

// =========================================
// CUSTOMER DASHBOARD
// =========================================

import CustomerDashboard from "./dashboards/Customer/CustomerDashboard";
import MyTickets from "./dashboards/Customer/pages/MyTickets";
import MyOrders from "./dashboards/Customer/pages/MyOrders";
import Profile from "./dashboards/Customer/pages/Profile";

// =========================================
// ORGANIZER DASHBOARD
// =========================================

import OrganizerLayout from "./dashboards/Organizer/OrganizerLayout";
import OrganizerDashboard from "./dashboards/Organizer/OrganizerDashboard";
import MyEvents from "./dashboards/Organizer/pages/MyEvents";
import CreateEvent from "./dashboards/Organizer/pages/CreateEvent";
import Bookings from "./dashboards/Organizer/pages/Bookings";
import Attendees from "./dashboards/Organizer/pages/Attendees";
import Revenue from "./dashboards/Organizer/pages/Revenue";
import OrganizerProfile from "./dashboards/Organizer/pages/OrganizerProfile";
import ManageEvent from "./dashboards/Organizer/pages/ManageEvent.jsx";
import EditEvent from "./dashboards/Organizer/pages/EditEvent.jsx";
import BookingDetails from "./dashboards/Organizer/pages/BookingDetails.jsx";

// =========================================
// ADMIN DASHBOARD
// =========================================

import AdminLayout from "./dashboards/Admin/AdminLayout";
import AdminDashboard from "./dashboards/Admin/AdminDashboard";
import AdminUsers from "./dashboards/Admin/pages/AdminUsers";
import AdminOrganizers from "./dashboards/Admin/pages/AdminOrganizers";
import AdminEvents from "./dashboards/Admin/pages/AdminEvents";
import AdminBookings from "./dashboards/Admin/pages/AdminBookings";
import AdminPayments from "./dashboards/Admin/pages/AdminPayments";
import AdminCategories from "./dashboards/Admin/pages/AdminCategories";
import AdminReports from "./dashboards/Admin/pages/AdminReports";

import "./App.css";

// =========================================
// HOME PAGE
// =========================================

function Home() {
  return (
    <>
      <Navbar />

      <main>
        <HeroSection />
        <LatestEvents />
        <MusicGenres />
        <PopularArtists />
        <UpcomingEvents />
        <WhyBookWithUs />
      </main>

      <Footer />
    </>
  );
}

// =========================================
// APP
// =========================================

function App() {
  return (
    <>
      <ScrollToTop />

      <Routes>

        {/* =========================================
            PUBLIC ROUTES
        ========================================= */}

        <Route path="/" element={<Home />} />

        <Route path="/events" element={<Events />} />

        <Route path="/categories" element={<Category />} />

        <Route path="/login" element={<Login />} />

        <Route path="/signup" element={<Signup />} />

        {/* PASSWORD RECOVERY */}

        <Route
          path="/forgot-password"
          element={<ForgotPassword />}
        />

        <Route
          path="/reset-password"
          element={<ResetPassword />}
        />

        <Route path="/contact" element={<Contact />} />

        <Route
          path="/events/:eventId"
          element={<PublicEvent />}
        />

        {/* =========================================
            CUSTOMER DASHBOARD
        ========================================= */}

        <Route
          element={
            <ProtectedRoute allowedRoles={["customer"]} />
          }
        >
          <Route
            path="/account"
            element={<CustomerDashboard />}
          />

          <Route
            path="/account/tickets"
            element={<MyTickets />}
          />

          <Route
            path="/account/orders"
            element={<MyOrders />}
          />

          <Route
            path="/account/profile"
            element={<Profile />}
          />

          <Route
            path="/customer"
            element={<Navigate to="/account" replace />}
          />
        </Route>

        {/* =========================================
            ORGANIZER DASHBOARD
        ========================================= */}

        <Route
          element={
            <ProtectedRoute allowedRoles={["organizer"]} />
          }
        >
          <Route
            path="/organizer"
            element={<OrganizerLayout />}
          >
            <Route index element={<OrganizerDashboard />} />

            <Route path="events" element={<MyEvents />} />

            <Route
              path="events/create"
              element={<CreateEvent />}
            />

            <Route
              path="events/:eventId/edit"
              element={<EditEvent />}
            />

            <Route
              path="events/:eventId"
              element={<ManageEvent />}
            />

            <Route path="bookings" element={<Bookings />} />

            <Route
              path="bookings/:id"
              element={<BookingDetails />}
            />

            <Route path="attendees" element={<Attendees />} />

            <Route path="revenue" element={<Revenue />} />

            <Route
              path="profile"
              element={<OrganizerProfile />}
            />
          </Route>
        </Route>

        {/* =========================================
            ADMIN DASHBOARD
        ========================================= */}

        <Route
          element={
            <ProtectedRoute allowedRoles={["admin"]} />
          }
        >
          <Route
            path="/admin"
            element={<AdminLayout />}
          >
            <Route index element={<AdminDashboard />} />

            <Route path="users" element={<AdminUsers />} />

            <Route
              path="organizers"
              element={<AdminOrganizers />}
            />

            <Route path="events" element={<AdminEvents />} />

            <Route path="bookings" element={<AdminBookings />} />

            <Route path="payments" element={<AdminPayments />} />

            <Route
              path="categories"
              element={<AdminCategories />}
            />

            <Route path="reports" element={<AdminReports />} />
          </Route>
        </Route>

        {/* =========================================
            PAGE NOT FOUND
        ========================================= */}

        <Route
          path="*"
          element={
            <div style={{ textAlign: "center", padding: "80px 20px" }}>
              <h1>404 - Page Not Found</h1>
              <p>The page you are looking for does not exist.</p>
              <a href="/">Return to Home</a>
            </div>
          }
        />

      </Routes>
    </>
  );
}

export default App;
