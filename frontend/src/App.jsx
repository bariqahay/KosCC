import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { isAuthenticated, getUser } from './utils/auth';

// Pages
import Login from './pages/Login';
import AdminDashboard from './pages/admin/Dashboard';
import Rooms from './pages/admin/Rooms';
import Tenants from './pages/admin/Tenants';
import Payments from './pages/admin/Payments';
import Complaints from './pages/admin/Complaints';
import TenantDashboard from './pages/tenant/Dashboard';
import TenantPayments from './pages/tenant/Payments';
import TenantComplaints from './pages/tenant/Complaints';

// Protected Route Component
function ProtectedRoute({ children, requiredRole = null }) {
  if (!isAuthenticated()) {
    return <Navigate to="/login" />;
  }

  if (requiredRole && getUser()?.role !== requiredRole) {
    return <Navigate to={getUser()?.role === 'admin' ? '/admin/dashboard' : '/tenant/dashboard'} />;
  }

  return children;
}

function App() {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />

        {/* Admin Routes */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/rooms"
          element={
            <ProtectedRoute requiredRole="admin">
              <Rooms />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/tenants"
          element={
            <ProtectedRoute requiredRole="admin">
              <Tenants />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/payments"
          element={
            <ProtectedRoute requiredRole="admin">
              <Payments />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/complaints"
          element={
            <ProtectedRoute requiredRole="admin">
              <Complaints />
            </ProtectedRoute>
          }
        />

        {/* Tenant Routes */}
        <Route
          path="/tenant/dashboard"
          element={
            <ProtectedRoute requiredRole="tenant">
              <TenantDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tenant/payments"
          element={
            <ProtectedRoute requiredRole="tenant">
              <TenantPayments />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tenant/complaints"
          element={
            <ProtectedRoute requiredRole="tenant">
              <TenantComplaints />
            </ProtectedRoute>
          }
        />

        {/* Root */}
        <Route path="/" element={<Navigate to={isAuthenticated() ? (getUser()?.role === 'admin' ? '/admin/dashboard' : '/tenant/dashboard') : '/login'} />} />

        {/* 404 */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;
