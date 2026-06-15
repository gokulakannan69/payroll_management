import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Employees from './pages/Employees';
import Payroll from './pages/Payroll';
import Leaves from './pages/Leaves';
import ChatBot from './pages/ChatBot';
import PrivateRoute from './components/PrivateRoute';
import ChatFloatingButton from './components/ChatFloatingButton';
import ApiKeysManager from './pages/ApiKeysManager';
import KnowledgeBase from './pages/KnowledgeBase';
import Login from './pages/Login';
import './App.css';

// Component to restrict access to admin/manager/hr roles
const AdminRoute = ({ children }) => {
  const userRole = localStorage.getItem('userRole');
  if (userRole === 'employee') {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
};

function App() {
  const [active, setActive] = useState('dashboard');
  return (
    <Router>
      <div className="app-container">
        <Sidebar active={active} setActive={setActive} />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
            <Route path="/employees/*" element={<PrivateRoute><AdminRoute><Employees /></AdminRoute></PrivateRoute>} />
            <Route path="/payroll/*" element={<PrivateRoute><Payroll /></PrivateRoute>} />
            <Route path="/leaves/*" element={<PrivateRoute><Leaves /></PrivateRoute>} />
            <Route path="/chat" element={<PrivateRoute><ChatBot /></PrivateRoute>} />
            <Route path="/knowledge" element={<PrivateRoute><AdminRoute><KnowledgeBase /></AdminRoute></PrivateRoute>} />
            <Route path="/keys" element={<PrivateRoute><AdminRoute><ApiKeysManager /></AdminRoute></PrivateRoute>} />
          </Routes>
        </main>
        <ChatFloatingButton />
      </div>
    </Router>
  );
}

export default App;
