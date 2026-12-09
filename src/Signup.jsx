import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUser, faEnvelope, faLock, faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons';

export default function Signup() {
  const navigate = useNavigate();
  const [role, setRole] = useState('renter');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignup = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (password !== confirmPassword) {
      return setErrorMsg("Passwords do not match!");
    }

    setLoading(true);

    try {
      const response = await fetch('/api/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email: email.trim().toLowerCase(), password, role })
      });

      const data = await response.json();

      if (response.ok) {
        alert('Account created successfully! Please login.');
        navigate('/login');
      } else {
        setErrorMsg(data.message || 'Something went wrong');
      }
    } catch (error) {
      setErrorMsg('Failed to connect to server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      {/* Soft Ambient Glows */}
      <div className="glass-orb orb-1"></div>
      <div className="glass-orb orb-2"></div>

      <div className="auth-glass-card">
        {/* Left Side - Form */}
        <div className="auth-form-panel">
          
          <div className="auth-card-nav">
            <Link to="/" className="auth-logo-inside">DriveOn</Link>
            <Link to="/" className="auth-back-link-inside">← Back to Home</Link>
          </div>

          <div className="auth-form-inner">
            <h2>Create Account</h2>
            <p>Join DriveOn today.</p>

            <div className="role-switcher glass-role-switcher">
              <button 
                type="button"
                className={role === 'renter' ? 'active' : ''} 
                onClick={() => setRole('renter')}
              >
                I want to Rent
              </button>
              <button 
                type="button"
                className={role === 'owner' ? 'active' : ''} 
                onClick={() => setRole('owner')}
              >
                I am an Owner
              </button>
            </div>
            
            <form onSubmit={handleSignup}>
              {errorMsg && <div className="auth-error">{errorMsg}</div>}

              <div className="form-group">
                <label>Full Name</label>
                <div className="input-wrapper glass-input">
                  <FontAwesomeIcon icon={faUser} className="input-icon" />
                  <input 
                    type="text" 
                    placeholder="Enter your full name" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required 
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Email address</label>
                <div className="input-wrapper glass-input">
                  <FontAwesomeIcon icon={faEnvelope} className="input-icon" />
                  <input 
                    type="email" 
                    placeholder="Enter your email" 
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
                    type={showPassword ? "text" : "password"} 
                    placeholder="Create a password" 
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
              
              <div className="form-group">
                <label>Confirm Password</label>
                <div className="input-wrapper glass-input">
                  <FontAwesomeIcon icon={faLock} className="input-icon" />
                  <input 
                    type={showConfirmPassword ? "text" : "password"} 
                    placeholder="Confirm your password" 
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required 
                  />
                  <FontAwesomeIcon 
                    icon={showConfirmPassword ? faEyeSlash : faEye} 
                    className="eye-icon" 
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)} 
                  />
                </div>
              </div>
              
              <button type="submit" className="auth-submit-btn" disabled={loading}>
                {loading ? 'Creating Account...' : 'Sign Up'}
              </button>
            </form>
            
            <p className="auth-footer-text">
              Already have an account? <Link to="/login">Login</Link>
            </p>
          </div>
        </div>

        {/* Right Side - Illustration */}
        <div className="auth-image-panel">
          <img 
            src="https://img.freepik.com/free-vector/sign-up-concept-illustration_114360-7865.jpg?w=800" 
            alt="Signup Illustration" 
          />
        </div>
      </div>
    </div>
  );
}