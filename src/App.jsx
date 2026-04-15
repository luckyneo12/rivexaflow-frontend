import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useStore } from './store';
import LoginPage from './pages/LoginPage';
import LandingPage from './pages/LandingPage';
import Onboarding from './pages/Onboarding';
import DashboardLayout from './pages/Dashboard/DashboardLayout';
import GymAppLayout from './modules/Gym/GymAppLayout';
import WebsiteRenderer from './components/WebsiteRenderer';

// Protect Routes Component
const ProtectedRoute = ({ children }) => {
  const { user, token } = useStore();

  if (!user || !token) {
    return <Navigate to="/login" replace />;
  }

  // If user is logged in but hasn't finished onboarding, force them to onboarding
  if (!user.onboarded && window.location.pathname !== '/onboarding') {
    return <Navigate to="/onboarding" replace />;
  }

  return children;
};

export default function App() {
  const { user, token } = useStore();

  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />

      {/* If logged in but not onboarded, redirect login page to onboarding */}
      <Route path="/login" element={(user && token && !user.onboarded) ? <Navigate to="/onboarding" replace /> : (user && token && user.onboarded) ? <Navigate to="/dashboard" replace /> : <LoginPage />} />

      {/* Onboarding Route (Must be logged in, but allowed if not onboarded) */}
      <Route
        path="/onboarding"
        element={
          (!user || !token) ? <Navigate to="/login" replace /> :
            (user.onboarded) ? <Navigate to="/dashboard" replace /> :
              <Onboarding />
        }
      />

      {/* Main App Dashboard with Nested Routes inside DashboardLayout */}
      <Route
        path="/dashboard/*"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      />

      {/* Public/Preview Route for Gym Customer Facing App */}
      <Route
        path="/gym/*"
        element={<GymAppLayout />}
      />

      {/* Dynamic App Builder Routes: Captures /mighty-fitness etc. */}
      {/* Must be at the bottom so it doesn't override /login or /dashboard */}
      <Route
        path="/:slug/*"
        element={<WebsiteRenderer />}
      />
    </Routes>
  );
}
