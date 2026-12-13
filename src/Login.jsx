import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEnvelope, faLock, faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons';
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from './firebase';
import { API_URL } from './api';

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
      // 1. Sign in with Firebase
      const userCredential = await signInWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
      
      // 2. Check if the user has verified their email
      if (!userCredential.user.emailVerified) {
        setErrorMsg('Please verify your email address. Check your inbox for the verification link.');
        setLoading(false);
        // Note: We don't log them out immediately in Firebase so they can click the link and try again
        return; 
      }

      // 3. If verified, log them into your MongoDB backend
      const response = await fetch(`${API_URL}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase(), password })
      });

      const data = await response.json();

      if (!response.ok) {
        setErrorMsg(data.message || 'Invalid email or password in database.');
        return;
      }

      localStorage.setItem('user', JSON.stringify(data.user));
      navigate('/home');
    } catch (error) {
      if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
        setErrorMsg('Invalid email or password.');
      } else {
        setErrorMsg(error.message || 'Unable to connect to DriveOn.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="glass-orb orb-1"></div>
      <div className="glass-orb orb-2"></div>

      <div className="auth-glass-card">
        <div className="auth-form-panel">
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
                  <input type="email" placeholder="Enter your email address" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </div>
              </div>

              <div className="form-group">
                <label>Password</label>
                <div className="input-wrapper glass-input">
                  <FontAwesomeIcon icon={faLock} className="input-icon" />
                  <input type={showPassword ? 'text' : 'password'} placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                  <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} className="eye-icon" onClick={() => setShowPassword(!showPassword)} />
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

        <div className="auth-image-panel">
          <img src="https://img.freepik.com/free-vector/mobile-login-concept-illustration_114360-83.jpg?w=800" alt="Login Illustration" />
        </div>
      </div>
    </div>
  );
}