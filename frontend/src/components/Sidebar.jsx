import React from 'react';
import { Home, Users, FileText, Calendar, MessageCircle, LogOut, Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import './Sidebar.css';

export default function Sidebar({ active, setActive }) {
  const navigate = useNavigate();
  const userEmail = localStorage.getItem('userEmail');
  const handleLogout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userRole');
    navigate('/login', { replace: true });
  };
  const userRole = localStorage.getItem('userRole') || 'employee';

  const allItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <Home size={18} />, roles: ['admin', 'hr', 'manager', 'employee'] },
    { id: 'employees', label: 'Employees', icon: <Users size={18} />, roles: ['admin', 'hr', 'manager'] },
    { id: 'payroll', label: userRole === 'employee' ? 'My Payroll' : 'Payroll', icon: <FileText size={18} />, roles: ['admin', 'hr', 'manager', 'employee'] },
    { id: 'leaves', label: 'Leaves', icon: <Calendar size={18} />, roles: ['admin', 'hr', 'manager', 'employee'] },
    { id: 'chatbot', label: 'AI Assistant', icon: <MessageCircle size={18} />, roles: ['admin', 'hr', 'manager', 'employee'] },
    { id: 'knowledge', label: 'Knowledge Base', icon: <FileText size={18} />, roles: ['admin'] },
    { id: 'apikeys', label: 'API Keys', icon: <Lock size={18} />, roles: ['admin'] },
    { id: 'logout', label: 'Logout', icon: <LogOut size={18} />, roles: ['admin', 'hr', 'manager', 'employee'] },
  ];

  const items = allItems.filter(item => item.roles.includes(userRole));

  return (
    <nav className="sidebar">
      <div className="user-info">
        <span className="user-email">{userEmail}</span>
      </div>
      <ul>
        {items.map(item => (
          <li
            key={item.id}
            className={active === item.id ? 'active' : ''}
            onClick={() => {
              if (item.id === 'logout') {
                handleLogout();
              } else {
                setActive(item.id);
                // Map sidebar IDs to route paths
                const routeMap = {
                  dashboard: '/dashboard',
                  employees: '/employees',
                  payroll: '/payroll',
                  leaves: '/leaves',
                  chatbot: '/chat',
                  knowledge: '/knowledge',
                  apikeys: '/keys',
                };
                const path = routeMap[item.id];
                if (path) navigate(path);
              }
            }}
          >
            {item.icon}
            <span>{item.label}</span>
          </li>
        ))}
      </ul>
    </nav>
  );
}
