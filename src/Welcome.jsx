import { Link } from 'react-router-dom';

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
          <Link to="/owner-dashboard" className="btn-outline">List Your Car</Link>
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

      {/* Empty Cars Section Placeholder */}
      <div className="car-section">
        <h2>Available Cars</h2>
        <div className="empty-state">
          <p>No cars have been listed yet. Be the first to <Link to="/owner-dashboard" style={{color: '#3b49df', fontWeight: 'bold'}}>List Your Car</Link>!</p>
        </div>
      </div>
    </div>
  );
}