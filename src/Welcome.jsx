
import { Link } from 'react-router-dom';
import './Welcome.css';

export default function Welcome() {
  return (
    <div className="drive-welcome">

      <nav className="drive-nav">
        <Link to="/" className="drive-brand">
          <span>DriveOn</span>
          <small>Your Journey, Your Way!</small>
        </Link>

        <div className="drive-nav-links">
          <a href="#welcome">Home</a>
          <a href="#cars">Cars</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
        </div>

        <div className="drive-nav-buttons">
          <Link to="/login" className="drive-signin">Sign In</Link>
          <Link to="/signup" className="drive-signup">Sign Up</Link>
        </div>
      </nav>

      <main className="drive-hero" id="welcome">
        <div className="drive-hero-content">
          <span className="drive-tagline">
            YOUR JOURNEY STARTS HERE
          </span>

          <h1>
            Looking for Modern Cars
            <br />
            to Rent here in <span>DriveOn?</span>
          </h1>

          <p>
            Find the perfect ride for your next trip.
            Explore comfortable, reliable and affordable
            cars for your journey across Bangladesh.
          </p>

          <Link to="/login" className="drive-book-button">
            Book Now <span>→</span>
          </Link>

          <div className="drive-trust">
            <span>✓ Easy Booking</span>
            <span>✓ Great Choices</span>
            <span>✓ Comfortable Rides</span>
          </div>
        </div>

        <div className="drive-hero-visual">
          <div className="drive-car-shape"></div>

          <img
            src="https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1100&q=85"
            alt="Modern SUV available for rent"
          />

          <div className="drive-image-label">
            <span>DRIVE YOUR WAY</span>
            <strong>Every journey matters.</strong>
          </div>
        </div>
      </main>

      <section className="drive-search">
        <div className="drive-search-field">
          <span className="drive-search-icon">📍</span>
          <div>
            <label>Location</label>
            <input
              type="text"
              placeholder="Where are you going?"
            />
          </div>
        </div>

        <div className="drive-search-field">
          <span className="drive-search-icon">📅</span>
          <div>
            <label>Pick-up Date</label>
            <input type="date" />
          </div>
        </div>

        <div className="drive-search-field">
          <span className="drive-search-icon">📅</span>
          <div>
            <label>Return Date</label>
            <input type="date" />
          </div>
        </div>

        <Link to="/login" className="drive-search-button">
          Search <span>→</span>
        </Link>
      </section>

      <section className="drive-about" id="about">
        <span>WELCOME TO DRIVEON</span>
        <h2>Your journey, made easier.</h2>
        <p>
          Discover a better way to rent cars. Find a vehicle
          that matches your plans and enjoy the journey.
        </p>
      </section>

      <footer className="drive-footer" id="contact">
        <strong>DriveOn</strong>
        <span>Your Journey, Your Way!</span>
        <p>© 2026 DriveOn. All rights reserved.</p>
      </footer>

    </div>
  );
}
