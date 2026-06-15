import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import axios from 'axios';
import './Login.css';

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('admin@gmail.com');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // after login, go back to intended page or dashboard
  const from = location.state?.from?.pathname || '/dashboard';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await axios.post('/api/auth/login', { email, password }, { headers: { 'Content-Type': 'application/json' }, withCredentials: true });
      // Assume backend returns JWT in json { accessToken }
      const { accessToken } = response.data;
      if (accessToken) {
        localStorage.setItem('authToken', accessToken);
        localStorage.setItem('userEmail', email);
        if (response.data.user && response.data.user.role) {
          localStorage.setItem('userRole', response.data.user.role);
        }
        navigate(from, { replace: true });
      } else {
        setError('Invalid login response');
      }
    } catch (err) {
      // Show generic network error when no response is received
      if (!err.response && err.request) {
        setError('Network Error');
      } else {
        const backendMsg = err.response?.data?.error;
        setError(backendMsg || err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-form-container">
        <div className="login-card">
          <div className="login-header">
            <h2>Payroll Management</h2>
            <p>Sign in to your account to continue.</p>
          </div>
            
            {error && (
              <>
                <div className="error-alert" role="alert">{error}</div>
                <button type="button" className="btn btn-secondary retry-btn" onClick={handleSubmit} disabled={loading} style={{marginTop: '0.5rem'}}>
                  Retry
                </button>
              </>
            )}

            
            <form onSubmit={handleSubmit} className="login-form">
              <div className="input-group">
                <label htmlFor="email" className="input-label">Email</label>
                <div className="input-with-icon">
                  <Mail className="input-icon" size={18} />
                  <input
                    type="email"
                    id="email"
                    className="modern-input has-icon"
                    placeholder="name@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="input-group">
                <label htmlFor="password" className="input-label">Password</label>
                <div className="input-with-icon">
                  <Lock className="input-icon" size={18} />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="password"
                    className="modern-input has-icon"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button 
                    type="button" 
                    className="toggle-password" 
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <button type="submit" className="btn btn-primary login-btn" disabled={loading}>
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>
        </div>
      </div>
    </div>
  );
}

export default Login;
