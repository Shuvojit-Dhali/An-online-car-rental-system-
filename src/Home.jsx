
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCarSide,
  faMapMarkerAlt,
  faCalendarAlt,
  faSearch,
  faHeart,
  faUserCircle,
  faChevronDown,
  faSignOutAlt,
  faSliders,
  faArrowRight,
  faCheckCircle,
  faBars,
  faTimes,
  faClock,
  faShieldAlt
} from '@fortawesome/free-solid-svg-icons';
import './Home.css';

const today = new Date().toISOString().split('T')[0];

export default function Home() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [location, setLocation] = useState('');
  const [searchText, setSearchText] = useState('');
  const [pickUpDate, setPickUpDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [sortBy, setSortBy] = useState('recommended');
  const [favorites, setFavorites] = useState([]);
  const [showProfile, setShowProfile] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [searchApplied, setSearchApplied] = useState(false);

  useEffect(() => {
    let loggedInUser = null;

    try {
      loggedInUser = JSON.parse(localStorage.getItem('user'));
    } catch {
      loggedInUser = null;
    }

    if (!loggedInUser) {
      navigate('/login');
      return;
    }

    if (loggedInUser.role !== 'renter') {
      navigate(loggedInUser.role === 'owner' ? '/owner-dashboard' : '/login');
      return;
    }

    setUser(loggedInUser);

    try {
      const savedFavorites = JSON.parse(
        localStorage.getItem(`driveon_favorites_${loggedInUser.email}`) || '[]'
      );
      setFavorites(savedFavorites);
    } catch {
      setFavorites([]);
    }
  }, [navigate]);

  const fetchCars = useCallback(async (dates = {}) => {
    setLoading(true);
    setError('');

    try {
      const params = new URLSearchParams();

      if (dates.pickUpDate && dates.returnDate) {
        params.set('pickUpDate', dates.pickUpDate);
        params.set('returnDate', dates.returnDate);
      }

      const query = params.toString();
      const response = await fetch(`/api/all-cars${query ? `?${query}` : ''}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Could not load cars.');
      }

      setCars(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Unable to connect to DriveOn.');
      setCars([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) fetchCars();
  }, [user, fetchCars]);

  const handleSearch = (event) => {
    event.preventDefault();

    if (pickUpDate && returnDate && returnDate <= pickUpDate) {
      setError('Return date must be after the pickup date.');
      return;
    }

    if ((pickUpDate && !returnDate) || (!pickUpDate && returnDate)) {
      setError('Please select both pickup and return dates.');
      return;
    }

    setSearchApplied(true);
    fetchCars({ pickUpDate, returnDate });
  };

  const clearSearch = () => {
    setLocation('');
    setSearchText('');
    setPickUpDate('');
    setReturnDate('');
    setSearchApplied(false);
    fetchCars();
  };

  const toggleFavorite = (carId) => {
    const updated = favorites.includes(carId)
      ? favorites.filter(id => id !== carId)
      : [...favorites, carId];

    setFavorites(updated);

    if (user) {
      localStorage.setItem(
        `driveon_favorites_${user.email}`,
        JSON.stringify(updated)
      );
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/');
  };

  const filteredCars = useMemo(() => {
    let result = [...cars];

    const combinedSearch = `${searchText} ${location}`.trim().toLowerCase();

    if (combinedSearch) {
      result = result.filter(car =>
        `${car.carName || ''} ${car.location || ''}`
          .toLowerCase()
          .includes(combinedSearch)
      );
    }

    if (sortBy === 'price-low') {
      result.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sortBy === 'price-high') {
      result.sort((a, b) => Number(b.price) - Number(a.price));
    } else if (sortBy === 'name') {
      result.sort((a, b) => (a.carName || '').localeCompare(b.carName || ''));
    }

    return result;
  }, [cars, searchText, location, sortBy]);

  const favoriteCars = filteredCars.filter(car =>
    favorites.includes(car._id)
  );

  if (!user) return null;

  return (
    <div className="driveon-home">
      <header className="do-header">
        <Link to="/home" className="do-brand">
          <span className="do-brand-icon">
            <FontAwesomeIcon icon={faCarSide} />
          </span>
          <span>Drive<span>On</span></span>
        </Link>

        <nav className={`do-nav ${mobileMenu ? 'do-nav-open' : ''}`}>
          <a className="do-nav-link active" href="#top" onClick={() => setMobileMenu(false)}>Home</a>
          <a className="do-nav-link" href="#cars" onClick={() => setMobileMenu(false)}>Explore Cars</a>
          <a className="do-nav-link" href="#favorites" onClick={() => setMobileMenu(false)}>Favorites</a>
        </nav>

        <div className="do-header-actions">
          <div className="do-profile-wrap">
            <button
              className="do-profile-button"
              onClick={() => setShowProfile(!showProfile)}
              type="button"
            >
              <span className="do-avatar">
                {(user.name || 'R').charAt(0).toUpperCase()}
              </span>
              <span className="do-profile-name">{user.name}</span>
              <FontAwesomeIcon icon={faChevronDown} />
            </button>

            {showProfile && (
              <div className="do-profile-menu">
                <div className="do-profile-menu-user">
                  <strong>{user.name}</strong>
                  <span>{user.email}</span>
                </div>
                <button type="button" onClick={handleLogout}>
                  <FontAwesomeIcon icon={faSignOutAlt} />
                  Sign out
                </button>
              </div>
            )}
          </div>

          <button
            className="do-mobile-menu"
            type="button"
            onClick={() => setMobileMenu(!mobileMenu)}
            aria-label="Toggle navigation"
          >
            <FontAwesomeIcon icon={mobileMenu ? faTimes : faBars} />
          </button>
        </div>
      </header>

      <main id="top">
        <section className="do-hero">
          <div className="do-hero-content">
            <div className="do-eyebrow">
              <span></span>
              YOUR JOURNEY, YOUR WAY
            </div>

            <h1>Find the right car.<br /><span>Enjoy the journey.</span></h1>

            <p>
              Discover cars from trusted owners and find the perfect ride
              for your next trip.
            </p>

            <div className="do-hero-points">
              <span><FontAwesomeIcon icon={faCheckCircle} /> Easy booking</span>
              <span><FontAwesomeIcon icon={faShieldAlt} /> Owner-confirmed reservations</span>
            </div>
          </div>

          <div className="do-hero-art">
            <div className="do-hero-orbit"></div>
            <div className="do-hero-image">
              <img
                src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1100&q=85"
                alt="Premium car"
              />
            </div>
            <div className="do-hero-floating-card">
              <span className="do-floating-icon"><FontAwesomeIcon icon={faCarSide} /></span>
              <div>
                <strong>Find your ride</strong>
                <small>Choose from listed cars</small>
              </div>
            </div>
          </div>
        </section>

        <section className="do-search-section">
          <form className="do-search-panel" onSubmit={handleSearch}>
            <div className="do-search-field">
              <span className="do-search-icon"><FontAwesomeIcon icon={faMapMarkerAlt} /></span>
              <div>
                <label htmlFor="do-location">Pickup location</label>
                <input
                  id="do-location"
                  type="text"
                  placeholder="Where do you need a car?"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>
            </div>

            <div className="do-search-field">
              <span className="do-search-icon"><FontAwesomeIcon icon={faCalendarAlt} /></span>
              <div>
                <label htmlFor="do-pickup">Pickup date</label>
                <input
                  id="do-pickup"
                  type="date"
                  min={today}
                  value={pickUpDate}
                  onChange={(e) => setPickUpDate(e.target.value)}
                />
              </div>
            </div>

            <div className="do-search-field">
              <span className="do-search-icon"><FontAwesomeIcon icon={faCalendarAlt} /></span>
              <div>
                <label htmlFor="do-return">Return date</label>
                <input
                  id="do-return"
                  type="date"
                  min={pickUpDate || today}
                  value={returnDate}
                  onChange={(e) => setReturnDate(e.target.value)}
                />
              </div>
            </div>

            <button type="submit" className="do-search-button">
              <FontAwesomeIcon icon={faSearch} />
              Search cars
            </button>
          </form>
        </section>

        <section className="do-benefits">
          <div>
            <span><FontAwesomeIcon icon={faCarSide} /></span>
            <div><strong>Cars for every journey</strong><small>Explore different options</small></div>
          </div>
          <div>
            <span><FontAwesomeIcon icon={faClock} /></span>
            <div><strong>Simple booking</strong><small>Send a request to the owner</small></div>
          </div>
          <div>
            <span><FontAwesomeIcon icon={faShieldAlt} /></span>
            <div><strong>Owner confirmation</strong><small>Know when your booking is approved</small></div>
          </div>
        </section>

        <section className="do-cars-section" id="cars">
          <div className="do-section-heading">
            <div>
              <span className="do-section-kicker">DISCOVER YOUR NEXT RIDE</span>
              <h2>Explore available cars</h2>
              <p>Choose a car that fits your plans and your budget.</p>
            </div>

            <div className="do-sort-control">
              <FontAwesomeIcon icon={faSliders} />
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="recommended">Recommended</option>
                <option value="price-low">Price: Low to high</option>
                <option value="price-high">Price: High to low</option>
                <option value="name">Car name</option>
              </select>
            </div>
          </div>

          <div className="do-inline-search">
            <FontAwesomeIcon icon={faSearch} />
            <input
              type="text"
              placeholder="Search by car name or location..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
            {(searchText || location || searchApplied) && (
              <button type="button" onClick={clearSearch}>Clear filters</button>
            )}
          </div>

          {error && <div className="do-alert">{error}</div>}

          {searchApplied && pickUpDate && returnDate && (
            <div className="do-search-note">
              Showing cars without confirmed bookings between {pickUpDate} and {returnDate}.
            </div>
          )}

          {loading ? (
            <div className="do-state-card">Finding cars for you...</div>
          ) : filteredCars.length > 0 ? (
            <div className="do-car-grid">
              {filteredCars.map((car) => (
                <article className="do-car-card" key={car._id}>
                  <div className="do-car-photo">
                    <img
                      src={car.image?.startsWith('http') ? car.image : car.image}
                      alt={car.carName}
                      onError={(e) => {
                        e.currentTarget.src = 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=900&q=80';
                      }}
                    />
                    <span className="do-available-badge">
                      <span></span> Listed
                    </span>
                    <button
                      type="button"
                      className={`do-favorite-button ${favorites.includes(car._id) ? 'is-favorite' : ''}`}
                      onClick={() => toggleFavorite(car._id)}
                      aria-label="Toggle favorite"
                    >
                      <FontAwesomeIcon icon={faHeart} />
                    </button>
                  </div>

                  <div className="do-car-content">
                    <div className="do-car-title-row">
                      <h3>{car.carName}</h3>
                    </div>

                    <p className="do-car-location">
                      <FontAwesomeIcon icon={faMapMarkerAlt} />
                      {car.location}
                    </p>

                    <div className="do-car-divider"></div>

                    <div className="do-car-bottom">
                      <div className="do-car-price">
                        <strong>৳{Number(car.price).toLocaleString('en-BD')}</strong>
                        <span>/ day</span>
                      </div>
                      <Link
                        to={`/book/${car._id}`}
                        className="do-book-button"
                      >
                        Book now <FontAwesomeIcon icon={faArrowRight} />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="do-state-card do-empty-card">
              <span><FontAwesomeIcon icon={faCarSide} /></span>
              <h3>No cars found</h3>
              <p>
                {searchApplied
                  ? 'No cars are available for the selected dates and filters. Try different dates or another location.'
                  : 'There are no listed cars matching your search right now.'}
              </p>
              <button type="button" onClick={clearSearch}>Show all cars</button>
            </div>
          )}
        </section>

        <section className="do-favorites-section" id="favorites">
          <div className="do-section-heading">
            <div>
              <span className="do-section-kicker">YOUR SHORTLIST</span>
              <h2>Your favorite cars</h2>
              <p>Cars you saved for later.</p>
            </div>
            <span className="do-favorite-count">
              <FontAwesomeIcon icon={faHeart} /> {favorites.length} saved
            </span>
          </div>

          {favoriteCars.length > 0 ? (
            <div className="do-favorite-list">
              {favoriteCars.map(car => (
                <div className="do-favorite-item" key={car._id}>
                  <img src={car.image} alt={car.carName} />
                  <div>
                    <strong>{car.carName}</strong>
                    <small>{car.location}</small>
                  </div>
                  <Link to={`/book/${car._id}`}>View</Link>
                </div>
              ))}
            </div>
          ) : (
            <div className="do-favorites-empty">
              <FontAwesomeIcon icon={faHeart} />
              <span>Your saved cars will appear here.</span>
            </div>
          )}
        </section>
      </main>

      <footer className="do-footer">
        <Link to="/home" className="do-brand">
          <span className="do-brand-icon"><FontAwesomeIcon icon={faCarSide} /></span>
          <span>Drive<span>On</span></span>
        </Link>
        <p>Find your ride. Enjoy your journey.</p>
        <span>© {new Date().getFullYear()} DriveOn. All rights reserved.</span>
      </footer>
    </div>
  );
}