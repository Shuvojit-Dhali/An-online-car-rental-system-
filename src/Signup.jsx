import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUser, faEnvelope, faLock, faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons';

export default function Signup() {
  const navigate = useNavigate();
  const [role, setRole] = useState('renter');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  // State for form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSignup = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    // Check if passwords match
    if (password !== confirmPassword) {
      return setErrorMsg("Passwords do not match!");
    }

    try {
      // Fetch using the Vite proxy (no need for http://localhost:5000)
      const response = await fetch('/api/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, role })
      });

      const data = await response.json();

      if (response.ok) {
        alert('Account created successfully! Please login.');
        navigate('/login'); // Redirect to login page on success
      } else {
        setErrorMsg(data.message || 'Something went wrong');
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

          <h2>Create Account</h2>
          <p>Join DriveOn today</p>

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
          
          <form className="auth-form" onSubmit={handleSignup}>
            {errorMsg && <p style={{color: 'red', marginBottom: '10px', fontWeight: 'bold'}}>{errorMsg}</p>}

            <div className="input-group">
              <label>Name</label>
              <div className="input-with-icon">
                <FontAwesomeIcon icon={faUser} className="icon" />
                <input 
                  type="text" 
                  placeholder="Enter your full name" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required 
                />
              </div>
            </div>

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
            
            <div className="input-group">
              <label>Confirm Password</label>
              <div className="input-with-icon">
                <FontAwesomeIcon icon={faLock} className="icon" />
                <input 
                  type={showConfirmPassword ? "text" : "password"} 
                  placeholder="Confirm your password" 
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required 
                />
                <FontAwesomeIcon 
                  icon={showConfirmPassword ? faEyeSlash : faEye} 
                  className="icon-eye" 
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)} 
                />
              </div>
            </div>
            
            <button type="submit" className="btn-primary w-100">Sign Up</button>
          </form>
          
          <p className="auth-footer">
            Already have an account? <Link to="/login" className="link-text">Login</Link>
          </p>
        </div>

        <div className="auth-image">
          <img src="https://img.freepik.com/free-vector/sign-up-concept-illustration_114360-7865.jpg?w=740" alt="Signup Illustration" />
        </div>

      </div>
    </div>
  );
}