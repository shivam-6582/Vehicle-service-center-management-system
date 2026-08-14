import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { MainLayout } from '../components/layouts/MainLayout';
import { ProtectedLayout } from '../components/layouts/ProtectedLayout';
import { useAuth } from '../context/AuthContext';
import { Login } from '../pages/Login';
import { Register } from '../pages/Register';
import { ForgotPassword } from '../pages/ForgotPassword';
import { ResetPassword } from '../pages/ResetPassword';
import { Profile } from '../pages/Profile';
import { Dashboard } from '../pages/Dashboard';
import { WorkOrders } from '../pages/WorkOrders';
import { Vehicles } from '../pages/Vehicles';
import { Inventory } from '../pages/Inventory';
import { Appointments } from '../pages/Appointments';
import { Customers } from '../pages/Customers';
import { Billing } from '../pages/Billing';
import { Reports } from '../pages/Reports';
import { Settings } from '../pages/Settings';
import { Unauthorized } from '../pages/Unauthorized';
import { NotFound } from '../pages/NotFound';

const RootRedirect: React.FC = () => {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-[#F6F6F6]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-[#287094] border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-extrabold text-[#023246] tracking-wider uppercase">
            Loading AutoCare System...
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  return <Navigate to={user.role === 'Admin' ? '/admin/dashboard' : '/customer/dashboard'} replace />;
};

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Public Auth Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* Default Root Route: Always redirect to /login if unauthenticated */}
      <Route path="/" element={<RootRedirect />} />

      {/* Protected Routes wrapped in MainLayout */}
      <Route element={<ProtectedLayout />}>
        <Route element={<MainLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route element={<ProtectedLayout allowedRoles={['Admin']} />}>
            <Route path="/admin/dashboard" element={<Dashboard />} />
          </Route>
          <Route element={<ProtectedLayout allowedRoles={['Customer']} />}>
            <Route path="/customer/dashboard" element={<Dashboard />} />
          </Route>

          <Route path="/profile" element={<Profile />} />

          {/* Sub-Routes */}
          <Route element={<ProtectedLayout allowedRoles={['Admin', 'Customer']} />}>
            <Route path="/work-orders" element={<WorkOrders />} />
            <Route path="/bookings" element={<Navigate to="/work-orders" replace />} />
            <Route path="/vehicles" element={<Vehicles />} />
            <Route path="/appointments" element={<Appointments />} />
            <Route path="/billing" element={<Billing />} />
          </Route>

          <Route element={<ProtectedLayout allowedRoles={['Admin']} />}>
            <Route path="/customers" element={<Customers />} />
            <Route path="/inventory" element={<Inventory />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/settings" element={<Settings />} />
          </Route>

          <Route path="/unauthorized" element={<Unauthorized />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Route>
    </Routes>
  );
};

