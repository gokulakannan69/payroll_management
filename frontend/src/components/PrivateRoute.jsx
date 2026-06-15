import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

// Simple auth check – token stored in localStorage
const isAuthenticated = () => !!localStorage.getItem('authToken');

function PrivateRoute({ children }) {
  const location = useLocation();
  if (!isAuthenticated()) {
    // redirect to login, preserving intended location
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  return children;
}

export default PrivateRoute;
