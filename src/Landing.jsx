import { Link } from 'react-router-dom';

export default function Landing() {
  return (
    <div className="landing-container">
      
      {/* 1. Transparent Navbar */}
      <nav className="landing-navbar">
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
      
      {/* 2. Hero Section with Angled Background */}
      <div className="landing-hero">
        <div className="hero-text">
          <h1>Looking for Modern Cars to Rent here in DriveOn?</h1>
          <p>Find the perfect ride for your next trip. We offer a wide range of cars from luxury to economy in Bangladesh.</p>
          <Link to="/signup" className="btn-primary large-btn">Book Now</Link>
        </div>
        
        <div className="hero-visual">
          {/* The angled grey background from Figma */}
          <div className="angled-bg"></div>
          {/* The car image */}
          <img 
            src="https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&q=80&w=800" 
            alt="Modern Black SUV" 
            className="hero-car-image" 
          />
        </div>
      </div>

      {/* 3. Floating Search Bar (Glass Effect) */}
      <div className="floating-search-bar">
        <div className="search-input">
          <span className="icon">📍</span>
          <div>
            <label>Location</label>
            <input type="text" placeholder="Dhaka, Bangladesh" />
          </div>
        </div>
        
        <div className="search-input">
          <span className="icon">📅</span>
          <div>
            <label>Pick-up Date</label>
            <input type="date" />
          </div>
        </div>
        
        <div className="search-input">
          <span className="icon">📅</span>
          <div>
            <label>Return Date</label>
            <input type="date" />
          </div>
        </div>
        
        <button className="btn-primary search-btn">Search</button>
      </div>

    </div>
  );
}