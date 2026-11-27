import { Link } from 'react-router-dom';
import './App.css';

export default function Signup() {
  return (
    <div className="auth-page">
      <div className="auth-card">
        <h2>Sign Up</h2>
        
        <form className="auth-form">
          <div className="input-group">
            <label>Name</label>
            <input type="text" placeholder="Enter your full name" required />
          </div>
          <div className="input-group">
            <label>Email</label>
            <input type="email" placeholder="Enter your email id" required />
          </div>
          <div className="input-group">
            <label>Password</label>
            <input type="password" placeholder="Enter your password" required />
          </div>
          <div className="input-group">
            <label>Confirm Password</label>
            <input type="password" placeholder="Confirm your password" required />
          </div>
          
          <button type="submit" className="btn-primary w-100">Sign Up</button>
        </form>
        
        <p className="auth-footer">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
}