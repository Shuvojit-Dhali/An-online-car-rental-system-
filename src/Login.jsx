import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEnvelope, faLock, faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons';

export default function Login() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (event) => {
    event.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase(), password })
      });

      const data = await response.json();

      if (!response.ok) {
        setErrorMsg(data.message || 'Invalid email or password.');
        return;
      }

      localStorage.setItem('user', JSON.stringify(data.user));

      if (data.user.role === 'owner') {
        navigate('/owner-dashboard');
      } else {
        navigate('/home');
      }
    } catch (error) {
      setErrorMsg('Unable to connect to DriveOn. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      {/* Background Orbs */}
      <div className="glass-orb orb-1"></div>
      <div className="glass-orb orb-2"></div>

      <div className="auth-glass-card">
        {/* Left Side - Form */}
        <div className="auth-form-panel">
          
          {/* Logo and Back Link INSIDE the card top area */}
          <div className="auth-card-nav">
            <Link to="/" className="auth-logo-inside">DriveOn</Link>
            <Link to="/" className="auth-back-link-inside">← Back to Home</Link>
          </div>

          <div className="auth-form-inner">
            <h2>Welcome back!</h2>
            <p>Sign in to continue your DriveOn journey.</p>

            <form onSubmit={handleLogin}>
              {errorMsg && <div className="auth-error">{errorMsg}</div>}

              <div className="form-group">
                <label>Email address</label>
                <div className="input-wrapper glass-input">
                  <FontAwesomeIcon icon={faEnvelope} className="input-icon" />
                  <input
                    type="email"
                    placeholder="Enter your email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Password</label>
                <div className="input-wrapper glass-input">
                  <FontAwesomeIcon icon={faLock} className="input-icon" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <FontAwesomeIcon
                    icon={showPassword ? faEyeSlash : faEye}
                    className="eye-icon"
                    onClick={() => setShowPassword(!showPassword)}
                  />
                </div>
              </div>

              <button type="submit" className="auth-submit-btn" disabled={loading}>
                {loading ? 'Signing in...' : 'Login'}
              </button>
            </form>

            <p className="auth-footer-text">
              Don't have an account? <Link to="/signup">Create an account</Link>
            </p>
          </div>
        </div>

        {/* Right Side - Image */}
        <div className="auth-image-panel">
          <img 
            src="https://img.freepik.com/free-vector/mobile-login-concept-illustration_114360-83.jpg?w=800" 
            alt="Login Illustration" 
          />
        </div>
      </div>
    </div>
  );
}