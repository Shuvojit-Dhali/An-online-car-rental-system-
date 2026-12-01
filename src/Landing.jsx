import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCarSide,
  faMapMarkerAlt,
  faCalendarAlt,
  faSearch,
  faCheckCircle,
  faShieldAlt,
  faClock,
  faArrowRight,
  faMoneyBillWave,
  faUserCircle,
} from '@fortawesome/free-solid-svg-icons';
import './Landing.css';

const today = new Date().toISOString().split('T')[0];

const features = [
  {
    icon: faCarSide,
    title: 'A car for every journey',
    text: 'Compare economy, comfort and premium cars in one place.',
  },
  {
    icon: faClock,
    title: 'Simple booking',
    text: 'Choose a car, select your dates and send a request in a few steps.',
  },
  {
    icon: faShieldAlt,
    title: 'Owner confirmation',
    text: 'Know when the owner approves your booking before you travel.',
  },
];

const commitments = [
  {
    icon: faShieldAlt,
    title: 'Owner-confirmed bookings',
    text: 'Every reservation is approved by the car owner before it is final.',
  },
  {
    icon: faCalendarAlt,
    title: 'Protected availability',
    text: 'A car confirmed for certain dates cannot be booked by another renter for those dates.',
  },
  {
    icon: faMoneyBillWave,
    title: 'Clear daily pricing',
    text: 'Daily rates are shown in BDT before you confirm your booking.',
  },
  {
    icon: faUserCircle,
    title: 'Easy for everyone',
    text: 'A simple sign-up and booking flow for renters and car owners alike.',
  },
];

export default function Landing() {
  const navigate = useNavigate();

  const [location, setLocation] = useState('');
  const [pickUpDate, setPickUpDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [searchError, setSearchError] = useState('');

  const handleSearch = (event) => {
    event.preventDefault();

    if ((pickUpDate && !returnDate) || (!pickUpDate && returnDate)) {
      setSearchError('Please select both pickup and return dates.');
      return;
    }

    if (pickUpDate && returnDate && returnDate <= pickUpDate) {
      setSearchError('Return date must be after the pickup date.');
      return;
    }

    setSearchError('');
    // Available cars are shown after sign-in, so the search is passed to the login page.
    navigate('/login', { state: { location, pickUpDate, returnDate } });
  };

  return (
    <div className="landing-page">
      <header className="landing-navbar">
        <div className="landing-wrap">
          <div className="landing-glass landing-navbar-inner">
            <Link to="/" className="landing-brand">
              <span className="landing-brand-icon">
                <FontAwesomeIcon icon={faCarSide} />
              </span>
              <span>
                Drive<span className="landing-brand-on">On</span>
              </span>
            </Link>

            <nav className="landing-nav-links">
              <a href="#top">Home</a>
              <a href="#cars">Cars</a>
              <a href="#about">About</a>
              <a href="#contact">Contact</a>
            </nav>

            <div className="landing-nav-actions">
              <Link to="/login" className="landing-signin">Sign In</Link>
              <Link to="/signup" className="landing-signup">Sign Up</Link>
            </div>
          </div>
        </div>
      </header>

      <main>
        <section className="landing-hero" id="top">
          <div className="landing-wrap landing-hero-inner">
            <div className="landing-hero-text">
              <div className="landing-eyebrow">Your journey, your way</div>

              <h1>Looking for modern cars to rent in DriveOn?</h1>

              <p>
                Find the perfect ride for your next trip. We offer a wide range
                of cars from luxury to economy in Bangladesh.
              </p>

              <Link to="/signup" className="landing-cta">
                Book now <FontAwesomeIcon icon={faArrowRight} />
              </Link>

              <div className="landing-points">
                <span>
                  <FontAwesomeIcon icon={faCheckCircle} /> Easy booking
                </span>
                <span>
                  <FontAwesomeIcon icon={faCheckCircle} /> Owner-confirmed reservations
                </span>
              </div>
            </div>

            <div className="landing-hero-visual">
              <div className="landing-glass landing-hero-card">
                <img
                  src="https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&q=80&w=1100"
                  alt="Modern car available for rent in DriveOn"
                />
              </div>

              <div className="landing-glass landing-float-badge">
                <span className="landing-float-icon">
                  <FontAwesomeIcon icon={faCarSide} />
                </span>
                <div>
                  <strong>Find your ride</strong>
                  <small>Choose from listed cars</small>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="landing-wrap">
          <form className="landing-glass landing-search" onSubmit={handleSearch}>
            <div className="landing-field">
              <FontAwesomeIcon icon={faMapMarkerAlt} className="landing-field-icon" />
              <div>
                <label htmlFor="landing-location">Pickup location</label>
                <input
                  id="landing-location"
                  type="text"
                  placeholder="Dhaka, Bangladesh"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>
            </div>

            <div className="landing-field">
              <FontAwesomeIcon icon={faCalendarAlt} className="landing-field-icon" />
              <div>
                <label htmlFor="landing-pickup">Pickup date</label>
                <input
                  id="landing-pickup"
                  type="date"
                  min={today}
                  value={pickUpDate}
                  onChange={(e) => setPickUpDate(e.target.value)}
                />
              </div>
            </div>

            <div className="landing-field">
              <FontAwesomeIcon icon={faCalendarAlt} className="landing-field-icon" />
              <div>
                <label htmlFor="landing-return">Return date</label>
                <input
                  id="landing-return"
                  type="date"
                  min={pickUpDate || today}
                  value={returnDate}
                  onChange={(e) => setReturnDate(e.target.value)}
                />
              </div>
            </div>

            <button type="submit" className="landing-search-btn">
              <FontAwesomeIcon icon={faSearch} />
              Search
            </button>

            {searchError && <p className="landing-search-error">{searchError}</p>}
          </form>
        </div>

        <section className="landing-section" id="cars">
          <div className="landing-wrap">
            <span className="landing-section-kicker">Why DriveOn</span>
            <h2>Everything you need for a smooth rental</h2>
            <p className="landing-section-intro">
              Browse listed cars, book in a few steps and travel with confidence.
            </p>

            <div className="landing-feature-grid">
              {features.map((item) => (
                <article className="landing-glass landing-feature" key={item.title}>
                  <span className="landing-feature-icon">
                    <FontAwesomeIcon icon={item.icon} />
                  </span>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="landing-section" id="about">
          <div className="landing-wrap">
            <div className="landing-glass landing-about-panel">
              <div className="landing-about-intro">
                <span className="landing-section-kicker">About DriveOn</span>
                <h2>A reliable way to rent a car in Bangladesh</h2>
                <p>
                  DriveOn connects renters with car owners on one transparent
                  platform. Browse listed cars, request the dates you need and
                  travel with a booking the owner has confirmed.
                </p>

                <div className="landing-about-actions">
                  <Link to="/signup" className="landing-cta">
                    Create an account
                  </Link>
                  <Link to="/login" className="landing-cta-secondary">
                    Sign in
                  </Link>
                </div>
              </div>

              <ul className="landing-commitments">
                {commitments.map((item) => (
                  <li key={item.title}>
                    <span className="landing-commit-icon">
                      <FontAwesomeIcon icon={item.icon} />
                    </span>
                    <div>
                      <strong>{item.title}</strong>
                      <small>{item.text}</small>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </main>

      <footer className="landing-footer" id="contact">
        <div className="landing-wrap">
          <div className="landing-glass landing-footer-inner">
            <div className="landing-footer-brand">
              <Link to="/" className="landing-brand">
                <span className="landing-brand-icon">
                  <FontAwesomeIcon icon={faCarSide} />
                </span>
                <span>
                  Drive<span className="landing-brand-on">On</span>
                </span>
              </Link>
              <p>Reliable car rentals for every journey in Bangladesh.</p>
            </div>

            <div className="landing-footer-col">
              <strong>Explore</strong>
              <a href="#top">Home</a>
              <a href="#cars">Cars</a>
              <a href="#about">About</a>
            </div>

            <div className="landing-footer-col">
              <strong>Account</strong>
              <Link to="/login">Sign in</Link>
              <Link to="/signup">Create account</Link>
            </div>
          </div>

          <p className="landing-copyright">
            © {new Date().getFullYear()} DriveOn. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}