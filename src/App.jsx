// ==========================
//  PROFESSIONAL APP WRAPPER
// ==========================

import React from "react";
import { Routes, Route, useLocation } from "react-router-dom";

import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";

// ================= AUTH & LANDING =================
import LandingPage from "./pages/Landing/LandingPage.jsx";
import Login from "./pages/Auth/Login.jsx";
import Signup from "./pages/Auth/Signup.jsx";
import OTPVerify from "./pages/Auth/OTPVerify.jsx";

// ================= USER DASHBOARD =================
import Dashboard from "./pages/Dashboard/Dashboard.jsx";

// ================= TOWING =================
import TowingService from "./pages/Towing/TowingService.jsx";
import TowingRequestForm from "./pages/Towing/TowingRequestForm.jsx";
import TowingHistory from "./pages/Towing/TowingHistory.jsx";
import TowingStatus from "./pages/Towing/TowingStatus.jsx";
import TowingMap from "./pages/Towing/TowingMap.jsx";
import TowingActive from "./pages/Towing/TowingActive.jsx";
import TowingTrack from "./pages/Towing/TowingTrack.jsx";

// ================= AMBULANCE =================
import AmbulanceService from "./pages/Ambulance/AmbulanceService.jsx";
import AmbulanceRequestForm from "./pages/Ambulance/AmbulanceRequestForm.jsx";
import AmbulanceHistory from "./pages/Ambulance/AmbulanceHistory.jsx";
import AmbulanceMap from "./pages/Ambulance/AmbulanceMap.jsx";

// ================= FUEL =================
import FuelService from "./pages/Fuel/FuelService.jsx";
import FuelRequestForm from "./pages/Fuel/FuelRequestForm.jsx";
import FuelHistory from "./pages/Fuel/FuelHistory.jsx";
import FuelStatus from "./pages/Fuel/FuelStatus.jsx";
import FuelActive from "./pages/Fuel/FuelActive.jsx";

// ================= GARAGE =================
import GarageService from "./pages/Garage/GarageService.jsx";
import GarageRequest from "./pages/Garage/GarageRequest.jsx";
import ActiveRequest from "./pages/Garage/ActiveRequest.jsx";
import TrackRequest from "./pages/Garage/TrackRequest.jsx";
import NearbyGarages from "./pages/Garage/NearbyGarages.jsx";

// ================= UNIVERSAL CHAT =================
import UniversalUserChat from "./pages/Chat/UniversalUserChat.jsx";
import UniversalProviderChatWrapper from "./pages/Chat/UniversalProviderChatWrapper.jsx";

// ================= PROVIDER =================
import ProviderSignup from "./Provider/ProviderSignup.jsx";
import ProviderSubscription from "./Provider/ProviderSubscription.jsx";
import ProviderHome from "./Provider/ProviderHome.jsx";
import ProviderGarageDashboard from "./Provider/ProviderGarageDashboard.jsx";
import ProviderFuelDashboard from "./Provider/ProviderFuelDashboard.jsx";
import ProviderTowingDashboard from "./Provider/ProviderTowingDashboard.jsx";
import ProviderAmbulanceDashboard from "./Provider/ProviderAmbulanceDashboard.jsx";
import ProviderRequestDetails from "./Provider/ProviderRequestDetails.jsx";
import ProviderMap from "./Provider/ProviderMap.jsx";
import ProviderPending from "./Provider/ProviderPending.jsx";
import ProviderRejected from "./Provider/ProviderRejected.jsx";
import BusinessSettings from "./Provider/BusinessSettings.jsx";

// ================= ADMIN =================
import AdminDashboard from "./pages/Admin/AdminDashboard.jsx";
import ProviderManagement from "./pages/Admin/ProviderManagement.jsx";
import Reports from "./pages/Admin/Reports.jsx";
import AdminSubscriptions from "./pages/Admin/AdminSubscriptions.jsx";
import Settings from "./pages/Admin/Settings.jsx";
import Requests from "./pages/Admin/Requests.jsx";
import AdminChatList from "./pages/Admin/AdminChatList.jsx";
import AdminChat from "./pages/Admin/AdminChat.jsx";

import "./App.css";

export default function App() {
  const location = useLocation();

  // =========================================
  //  PROFESSIONAL NAVBAR & FOOTER VISIBILITY
  // =========================================

  // These paths represent "application mode"
  // (no landing navbar/footer)
  const hiddenUIRoutes = [
    "/login",
    "/signup",
    "/otp",
    "/dashboard",
    "/fuel",
    "/garage",
    "/towing",
    "/ambulance",
    "/provider",
    "/admin",
    "/chat"
  ];

  const hideUI = hiddenUIRoutes.some(path =>
    location.pathname.startsWith(path)
  );

  // =========================================
  //                RENDERING
  // =========================================

  return (
    <div className="app-root">

      {/* Show Navbar ONLY on marketing pages */}
      {!hideUI && <Navbar />}

      <main className="main-content">
        <Routes>

          {/* PUBLIC */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/otp" element={<OTPVerify />} />

          {/* USER DASHBOARD */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute role="user">
                <Dashboard />
              </ProtectedRoute>
            }
          />

          {/* TOWING */}
          <Route path="/towing" element={<TowingService />} />
          <Route path="/towing/request" element={<TowingRequestForm />} />
          <Route path="/towing/history" element={<TowingHistory />} />
          <Route path="/towing/status/:id" element={<TowingStatus />} />
          <Route path="/towing/map/:id" element={<TowingMap />} />
          <Route path="/towing/active" element={<TowingActive />} />
          <Route path="/towing/track/:id" element={<TowingTrack />} />

          {/* AMBULANCE */}
          <Route path="/ambulance" element={<AmbulanceService />} />
          <Route path="/ambulance/request" element={<AmbulanceRequestForm />} />
          <Route path="/ambulance/history" element={<AmbulanceHistory />} />
          <Route path="/ambulance/status/:id" element={<AmbulanceMap />} />
          <Route path="/ambulance/map/:id" element={<AmbulanceMap />} />

          {/* FUEL */}
          <Route path="/fuel" element={<FuelService />} />
          <Route path="/fuel/request" element={<FuelRequestForm />} />
          <Route path="/fuel/history" element={<FuelHistory />} />
          <Route path="/fuel/status/:id" element={<FuelStatus />} />
          <Route path="/fuel/active" element={<FuelActive />} />

          {/* GARAGE */}
          <Route path="/garage" element={<GarageService />} />
          <Route path="/garage/request" element={<GarageRequest />} />
          <Route path="/garage/active" element={<ActiveRequest />} />
          <Route path="/garage/track/:id" element={<TrackRequest />} />
          <Route path="/nearby-garages" element={<NearbyGarages />} />

          {/* USER CHAT */}
          <Route path="/garage/chat/:requestId" element={<UniversalUserChat />} />

          {/* PROVIDER */}
          <Route path="/provider/signup" element={<ProviderSignup />} />
          <Route path="/provider/subscription" element={<ProviderSubscription />} />
          <Route path="/provider/settings" element={<BusinessSettings />} />

          <Route
            path="/provider/dashboard"
            element={
              <ProtectedRoute role="provider">
                <ProviderHome />
              </ProtectedRoute>
            }
          />

          <Route
            path="/provider/garage"
            element={
              <ProtectedRoute role="provider">
                <ProviderGarageDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/provider/fuel"
            element={
              <ProtectedRoute role="provider">
                <ProviderFuelDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/provider/towing"
            element={
              <ProtectedRoute role="provider">
                <ProviderTowingDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/provider/ambulance"
            element={
              <ProtectedRoute role="provider">
                <ProviderAmbulanceDashboard />
              </ProtectedRoute>
            }
          />

          <Route path="/provider/details/:id" element={<ProviderRequestDetails />} />
          <Route path="/provider/map/:id" element={<ProviderMap />} />
          <Route path="/provider/pending" element={<ProviderPending />} />
          <Route path="/provider/rejected" element={<ProviderRejected />} />

          {/* PROVIDER CHAT */}
          <Route path="/provider/chat/:requestId" element={<UniversalProviderChatWrapper />} />

          {/* ADMIN */}
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/providers" element={<ProviderManagement />} />
          <Route path="/admin/requests" element={<Requests />} />
          <Route path="/admin/reports" element={<Reports />} />
          <Route path="/admin/subscriptions" element={<AdminSubscriptions />} />
          <Route path="/admin/settings" element={<Settings />} />
          <Route path="/admin/chats" element={<AdminChatList />} />
          <Route path="/admin/chat/:requestId" element={<AdminChat />} />

          {/* 404 */}
          <Route path="*" element={<div>404 - Page Not Found</div>} />

        </Routes>
      </main>

      {/* Show Footer ONLY on public marketing pages */}
      {!hideUI && <Footer />}
    </div>
  );
}
