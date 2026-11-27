import { Link } from 'react-router-dom';
import './App.css';

export default function Welcome() {
  return (
    <div className="welcome-page">
      {/* Navbar */}
      <nav className="navbar">
        <h2>DriveOn</h2>
        <div className="nav-center">
          <a href="#">Home</a>
          <a href="#">Cars</a>
          <a href="#">About</a>
          <a href="#">Contact</a>
        </div>
        <div className="nav-links">
          <Link to="/login" className="btn-text">Sign In</Link>
          <Link to="/signup" className="btn-primary">Sign Up</Link>
        </div>
      </nav>
      
      {/* Hero Section */}
      <div className="hero-container">
        <div className="hero-left">
          <h1>Looking for Modern Cars to Rent here in DriveOn?</h1>
          <p>Find the perfect ride for your next trip. We offer a wide range of cars from luxury to economy in Bangladesh.</p>
          <button className="btn-primary">Book Now</button>
        </div>
        <div className="hero-right">
          <img src="https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&q=80&w=800" alt="Car" />
        </div>
      </div>

      {/* Floating Search Bar */}
      <div className="search-bar">
        <div className="search-item">
          <span>📍 Location</span>
        </div>
        <div className="search-item">
          <span>📅 Pick-up Date</span>
        </div>
        <div className="search-item">
          <span>📅 Return Date</span>
        </div>
        <button className="btn-primary">Search</button>
      </div>

      {/* Car Grid Section */}
      <div className="car-section">
        <h2>Available Cars</h2>
        <div className="car-grid">
          
          <div className="car-card">
            <img src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&q=80&w=400" alt="Toyota Axio" />
            <h3>Toyota Axio</h3>
            <p>৳ 3,500 / day</p>
          </div>
          
          <div className="car-card">
            <img src="https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&q=80&w=400" alt="Suzuki Swift" />
            <h3>Suzuki Swift</h3>
            <p>৳ 2,500 / day</p>
          </div>
          
          <div className="car-card">
            <img src="https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&q=80&w=400" alt="Toyota Noah" />
            <h3>Toyota Noah</h3>
            <p>৳ 4,000 / day</p>
          </div>
          
          <div className="car-card">
            <img src="https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?auto=format&fit=crop&q=80&w=400" alt="Toyota Premio" />
            <h3>Toyota Premio</h3>
            <p>৳ 3,800 / day</p>
          </div>

        </div>
      </div>

    </div>
  );
}