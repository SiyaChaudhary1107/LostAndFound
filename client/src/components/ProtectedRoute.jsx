import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, adminOnly = false }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-10 text-sm text-gray-600">
        Loading...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname + location.search }} replace />;
  }

  if (adminOnly && user.role !== 'admin') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-10">
        <div className="bg-white border border-gray-300 rounded p-6">
          <h1 className="text-lg font-bold text-campusRed mb-2">Access Denied</h1>
          <p className="text-sm text-gray-700">This page is only for admins.</p>
        </div>
      </div>
    );
  }

  return children;
}
