import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEnvelope, faLock, faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons';

export default function Login() {
  const navigate = useNavigate();
  const [role, setRole] = useState('renter');
  const [showPassword, setShowPassword] = useState(false);
  
  // Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, role })
      });

      const data = await response.json();

      if (response.ok) {
        alert('Login successful!');
        
        // Save user info to local storage (basic session management)
        localStorage.setItem('user', JSON.stringify(data.user));
        
        // Redirect based on role
        if (role === 'owner') {
          navigate('/owner-dashboard');
        } else {
          navigate('/home'); // Send renters to the logged-in Home page
        }
      } else {
        setErrorMsg(data.message || 'Login failed');
      }
    } catch (error) {
      setErrorMsg('Failed to connect to server.');
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        
        <div className="auth-card">
          <Link to="/" className="back-link">← Back to Home</Link>
          
          <h2>Login now</h2>
          <p>Hi, Welcome back 👋</p>

          <div className="role-toggle">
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
          
          <form className="auth-form" onSubmit={handleLogin}>
            {errorMsg && <p style={{color: 'red', marginBottom: '10px', fontWeight: 'bold'}}>{errorMsg}</p>}

            <div className="input-group">
              <label>Email</label>
              <div className="input-with-icon">
                <FontAwesomeIcon icon={faEnvelope} className="icon" />
                <input 
                  type="email" 
                  placeholder="Enter your email id" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required 
                />
              </div>
            </div>
            
            <div className="input-group">
              <label>Password</label>
              <div className="input-with-icon">
                <FontAwesomeIcon icon={faLock} className="icon" />
                <input 
                  type={showPassword ? "text" : "password"} 
                  placeholder="Enter your password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required 
                />
                <FontAwesomeIcon 
                  icon={showPassword ? faEyeSlash : faEye} 
                  className="icon-eye" 
                  onClick={() => setShowPassword(!showPassword)} 
                />
              </div>
            </div>
            
            <div className="form-options">
              <label className="checkbox-label">
                <input type="checkbox" /> 
                <span>Remember Me</span>
              </label>
              <a href="#">Forgot Password?</a>
            </div>
            
            <button type="submit" className="btn-primary w-100">Login</button>
          </form>
          
          <p className="auth-footer">
            Not registered yet? <Link to="/signup" className="link-text">Create an account</Link>
          </p>
        </div>

        <div className="auth-image">
          <img src="https://img.freepik.com/free-vector/login-concept-illustration_114360-739.jpg?w=740" alt="Login Illustration" />
        </div>

      </div>
    </div>
  );
}