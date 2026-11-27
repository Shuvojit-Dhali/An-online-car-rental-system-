import { useState } from 'react';
import { Link } from 'react-router-dom';
import './App.css';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = (e) => {
    e.preventDefault(); // Prevents page refresh
    console.log("Login Attempt:", { email, password });
    alert(`Attempting to login with: ${email}`);
    // Later, we will send this data to PHP here!
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h2>Login now</h2>
        <p>Hi, Welcome back 👋</p>
        
        <form className="auth-form" onSubmit={handleLogin}>
          <div className="input-group">
            <label>Email</label>
            <input 
              type="email" 
              placeholder="Enter your email id" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required 
            />
          </div>
          <div className="input-group">
            <label>Password</label>
            <input 
              type="password" 
              placeholder="Enter your password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required 
            />
          </div>
          
          <div className="form-options">
            <label><input type="checkbox" /> Remember Me</label>
            <a href="#">Forgot Password?</a>
          </div>
          
          <button type="submit" className="btn-primary w-100">Login</button>
        </form>
        
        <p className="auth-footer">
          Not registered yet? <Link to="/signup">Create an account</Link>
        </p>
      </div>
    </div>
  );
}