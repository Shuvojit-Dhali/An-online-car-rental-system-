import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faCarSide,
  faArrowRight, 
  faSearch,
  faShieldAlt,
  faStar,
  faKey,
  faCalendarCheck,
  faChevronRight
} from '@fortawesome/free-solid-svg-icons';
import './Landing.css';

export default function Landing() {
  return (
    <div className="landing-page">
      {/* Background Mesh Gradient */}
      <div className="glow-top"></div>
      <div className="glow-bottom"></div>

      {/* Navbar */}
      <nav className="landing-nav">
        <Link to="/" className="do-brand">
          <span className="do-brand-icon">
            <FontAwesomeIcon icon={faCarSide} />
            <span className="do-brand-accent"></span>
          </span>
          <span style={{ color: '#fff' }}>Drive<span style={{ color: '#8b85ff' }}>On</span></span>
        </Link>
        <div className="landing-nav-links">
          <a href="#how-it-works" className="nav-btn-text">How it works</a>
          <a href="#brands" className="nav-btn-text">Brands</a>
          <Link to="/login" className="nav-btn-text">Sign In</Link>
          <Link to="/signup" className="nav-btn-primary">Sign Up</Link>
        </div>
      </nav>

      {/* Main Hero Section */}
      <main className="landing-main">
        <div className="landing-hero">
          
          <div className="hero-content">
            <div className="hero-badge">
              <span className="badge-dot"></span>
              #1 Premium Car Rental Platform
            </div>
            
            <h1>Looking for Modern Cars to Rent here in DriveOn?</h1>
            
            <p>
              Find the perfect vehicle for your journey. We provide a seamless 
              booking experience with premium cars from trusted local owners.
            </p>

            <div className="hero-actions">
              <Link to="/signup" className="btn-hero-primary">
                Book Now <FontAwesomeIcon icon={faArrowRight} />
              </Link>
              <Link to="/login" className="btn-hero-secondary">
                Explore Fleet
              </Link>
            </div>

            <div className="hero-trust">
              <div className="trust-avatars">
                <span>A</span><span>M</span><span>S</span><span>+</span>
              </div>
              <p>Trusted by <strong>2,000+</strong> happy renters</p>
            </div>
          </div>

          {/* Redesigned Figma-Style Hero Visuals */}
          <div className="hero-visuals">
            {/* V-Shape Background Cutout */}
            <div className="figma-v-shape"></div>
            
            <div className="floating-car-card">
              <img src="https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1000&q=80" alt="Luxury Car" />
              <div className="car-card-info">
                <div>
                  <h3>Corvette Stingray</h3>
                  <p>Sport • Auto • 2 Seats</p>
                </div>
              </div>
            </div>

            <div className="floating-ui-card rating-card">
              <FontAwesomeIcon icon={faStar} className="star-icon" />
              <div>
                <strong>4.9/5</strong>
                <span>Excellent Rating</span>
              </div>
            </div>

            <div className="floating-ui-card verified-card">
              <FontAwesomeIcon icon={faShieldAlt} className="shield-icon" />
              <div>
                <strong>100% Verified</strong>
                <span>Trusted Owners</span>
              </div>
            </div>
          </div>

        </div>
      </main>

      {/* How It Works Section */}
      <section className="landing-section" id="how-it-works">
        <div className="section-header">
          <span className="section-kicker">SIMPLE PROCESS</span>
          <h2>Rent a car in 3 steps</h2>
          <p>Get on the road quickly with our streamlined booking experience.</p>
        </div>
        
        <div className="steps-grid">
          <div className="step-card">
            <span className="step-number">01</span>
            <div className="step-icon"><FontAwesomeIcon icon={faSearch} /></div>
            <h3>Find your car</h3>
            <p>Browse our extensive fleet of premium vehicles and find the perfect match for your trip.</p>
          </div>
          <div className="step-card">
            <span className="step-number">02</span>
            <div className="step-icon"><FontAwesomeIcon icon={faCalendarCheck} /></div>
            <h3>Book your dates</h3>
            <p>Select your pickup and return dates, and submit your driver details securely.</p>
          </div>
          <div className="step-card">
            <span className="step-number">03</span>
            <div className="step-icon"><FontAwesomeIcon icon={faKey} /></div>
            <h3>Get the keys</h3>
            <p>Once the owner confirms, meet up, grab the keys, and enjoy your journey!</p>
          </div>
        </div>
      </section>

      {/* Popular Brands Section */}
      <section className="landing-section" id="brands">
        <div className="section-header">
          <span className="section-kicker">EXPLORE OUR FLEET</span>
          <h2>Browse by Brand</h2>
          <p>We offer a wide variety of vehicles from the most trusted manufacturers.</p>
        </div>

        <div className="brands-grid">
          {['Toyota', 'Honda', 'Nissan', 'Mitsubishi', 'BMW', 'Mercedes'].map((brand, i) => (
            <Link to="/login" key={i} className="brand-card">
              <span className="brand-name">{brand}</span>
              <FontAwesomeIcon icon={faChevronRight} className="brand-arrow" />
            </Link>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="landing-cta">
        <div className="cta-content">
          <h2>Ready to hit the road?</h2>
          <p>Join thousands of renters and car owners in the most trusted community.</p>
          <div className="cta-actions">
            <Link to="/signup" className="btn-hero-primary">
              Create an Account <FontAwesomeIcon icon={faArrowRight} />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link to="/" className="do-brand">
              <span className="do-brand-icon">
                <FontAwesomeIcon icon={faCarSide} />
                <span className="do-brand-accent"></span>
              </span>
              <span style={{ color: '#fff' }}>Drive<span style={{ color: '#8b85ff' }}>On</span></span>
            </Link>
            <p>The most trusted peer-to-peer car rental marketplace. Find your ride, enjoy your journey.</p>
          </div>
          
          <div className="footer-links">
            <h4>Platform</h4>
            <Link to="/login">Browse Cars</Link>
            <Link to="/signup">Become an Owner</Link>
            <a href="#how-it-works">How it works</a>
          </div>
          
          <div className="footer-links">
            <h4>Support</h4>
            <a href="#help">Help Center</a>
            <a href="#terms">Terms of Service</a>
            <a href="#privacy">Privacy Policy</a>
          </div>
          
          <div className="footer-links">
            <h4>Contact</h4>
            <a href="mailto:support@driveon.com">support@driveon.com</a>
            <a href="tel:01621214891">01621214891</a>
            <p>Dhaka, Bangladesh</p>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} DriveOn. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}