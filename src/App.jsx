
import React from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import { Toaster } from "react-hot-toast";

// Authentication Pages
import Login from "./Pages/Auth/Login";
import Register from "./Pages/Auth/Register";
import ForgotPassword from "./Pages/Auth/ForgotPassword";
import VerifyOtp from "./Pages/Auth/VerifyOtp";
import ResetPassword from "./Pages/Auth/ResetPassword";

// Protected Routes and Layout
import ProtectedRoute from "./Components/Common/ProtectedRoute";
import VendorLayout from "./Components/Layout/VendorLayout";

// Dashboard
import Dashboard from "./Pages/Dashboard/Dashboard";

// Cars
import MyCars from "./Pages/Cars/MyCars";
import AddCar from "./Pages/Cars/AddCar";
import EditCar from "./Pages/Cars/EditCar";

// Bookings
import Bookings from "./Pages/Bookings/Bookings";
import BookingDetails from "./Pages/Bookings/BookingDetails";

// Other Pages
import Calendar from "./Pages/Calendar/Calendar";
import Payments from "./Pages/Payments/Payments";
import Reviews from "./Pages/Reviews/Reviews";
import Notifications from "./Pages/Notifications/Notifications";
import Profile from "./Pages/Profile/Profile";

const App = () => {
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            borderRadius: "10px",
            background: "#1e293b",
            color: "#fff",
          },
        }}
      />

      <Routes>
        {/* Default Page - Authentication */}
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* Public Authentication Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/verify-otp" element={<VerifyOtp />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* Protected Vendor Routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<VendorLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />

            {/* Cars */}
            <Route path="/cars" element={<MyCars />} />
            <Route path="/cars/add" element={<AddCar />} />
            <Route path="/cars/edit/:carId" element={<EditCar />} />

            {/* Bookings */}
            <Route path="/bookings" element={<Bookings />} />
            <Route
              path="/bookings/:bookingId"
              element={<BookingDetails />}
            />

            {/* Other Pages */}
            <Route path="/calendar" element={<Calendar />} />
            <Route path="/payments" element={<Payments />} />
            <Route path="/reviews" element={<Reviews />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/profile" element={<Profile />} />
          </Route>
        </Route>

        {/* Invalid URL */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
