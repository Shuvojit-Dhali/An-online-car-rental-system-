import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCarSide,
  faMapMarkerAlt,
  faCalendarAlt,
  faSearch,
  faHeart,
  faChevronDown,
  faSignOutAlt,
  faSliders,
  faArrowRight,
  faCheckCircle,
  faBars,
  faTimes,
  faShieldAlt,
  faDashboard,
  faCar,
  faMoneyBillWave
} from '@fortawesome/free-solid-svg-icons';
import './Home.css';

export default function Home() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Advanced Filters
  const [searchText, setSearchText] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('All Brands');
  const [selectedType, setSelectedType] = useState('All Types');
  const [priceRange, setPriceRange] = useState('All Prices');
  
  // UI State
  const [favorites, setFavorites] = useState([]);
  const [showProfile, setShowProfile] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  // My Bookings State
  const [myBookings, setMyBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(true);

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

  const fetchCars = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/all-cars');
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Could not load cars.');
      setCars(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Unable to connect to DriveOn.');
      setCars([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchMyBookings = useCallback(async (email) => {
    setLoadingBookings(true);
    try {
      const response = await fetch(`/api/bookings/renter/${encodeURIComponent(email)}`);
      const data = await response.json();
      if (response.ok) setMyBookings(data);
    } catch (err) {
      console.error("Could not load bookings", err);
    } finally {
      setLoadingBookings(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      fetchCars();
      fetchMyBookings(user.email);
    }
  }, [user, fetchCars, fetchMyBookings]);

  const toggleFavorite = (carId) => {
    const updated = favorites.includes(carId)
      ? favorites.filter(id => id !== carId)
      : [...favorites, carId];

    setFavorites(updated);
    if (user) {
      localStorage.setItem(`driveon_favorites_${user.email}`, JSON.stringify(updated));
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/');
  };

  // Helper to extract Brand (e.g., "Toyota Axio" -> "Toyota")
  const getBrand = (carName) => {
    if (!carName) return 'Other';
    const firstWord = carName.split(' ')[0];
    return firstWord.charAt(0).toUpperCase() + firstWord.slice(1).toLowerCase();
  };

  // Helper to guess Type
  const getType = (carName) => {
    const name = carName.toLowerCase();
    if (name.includes('suv') || name.includes('x-trail') || name.includes('h6')) return 'SUV';
    if (name.includes('premio') || name.includes('axio') || name.includes('corolla')) return 'Sedan';
    if (name.includes('noah') || name.includes('hiance')) return 'Van';
    return 'Luxury';
  };

  const availableBrands = useMemo(() => {
    const brands = new Set(cars.map(car => getBrand(car.carName)));
    return ['All Brands', ...Array.from(brands).sort()];
  }, [cars]);

  const filteredCars = useMemo(() => {
    let result = [...cars];

    if (searchText) {
      result = result.filter(car =>
        `${car.carName || ''} ${car.location || ''}`.toLowerCase().includes(searchText.toLowerCase())
      );
    }

    if (selectedBrand !== 'All Brands') {
      result = result.filter(car => getBrand(car.carName) === selectedBrand);
    }

    if (selectedType !== 'All Types') {
      result = result.filter(car => getType(car.carName) === selectedType);
    }

    if (priceRange !== 'All Prices') {
      if (priceRange === 'Under 3000') result = result.filter(car => Number(car.price) < 3000);
      if (priceRange === '3000 - 5000') result = result.filter(car => Number(car.price) >= 3000 && Number(car.price) <= 5000);
      if (priceRange === 'Over 5000') result = result.filter(car => Number(car.price) > 5000);
    }

    return result;
  }, [cars, searchText, selectedBrand, selectedType, priceRange]);

  const favoriteCars = filteredCars.filter(car => favorites.includes(car._id));

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(`${dateStr}T00:00:00`).toLocaleDateString('en-GB', {
      day: '2-digit', month: 'short', year: 'numeric'
    });
  };

  if (!user) return null;

  return (
    <div className="driveon-home">
      <header className="do-header">
        <Link to="/home" className="do-brand">
          <span className="do-brand-icon">
            <FontAwesomeIcon icon={faCarSide} />
            <span className="do-brand-accent"></span>
          </span>
          <span>Drive<span>On</span></span>
        </Link>

        <nav className={`do-nav ${mobileMenu ? 'do-nav-open' : ''}`}>
          <a className="do-nav-link active" href="#top" onClick={() => setMobileMenu(false)}>Home</a>
          <a className="do-nav-link" href="#cars" onClick={() => setMobileMenu(false)}>Explore Cars</a>
          <a className="do-nav-link" href="#favorites" onClick={() => setMobileMenu(false)}>Favorites</a>
          <a className="do-nav-link" href="#my-bookings" onClick={() => setMobileMenu(false)}>My Bookings</a>
          {user.role === 'owner' && (
            <Link to="/owner-dashboard" className="do-nav-link" style={{ color: 'var(--do-purple)', fontWeight: '800' }}>
              My Dashboard
            </Link>
          )}
        </nav>

        <div className="do-header-actions">
          <div className="do-profile-wrap">
            <button className="do-profile-button" onClick={() => setShowProfile(!showProfile)} type="button">
              <span className="do-avatar">{(user.name || 'U').charAt(0).toUpperCase()}</span>
              <span className="do-profile-name">{user.name}</span>
              <FontAwesomeIcon icon={faChevronDown} />
            </button>

            {showProfile && (
              <div className="do-profile-menu">
                <div className="do-profile-menu-user">
                  <strong>{user.name}</strong>
                  <span>{user.email}</span>
                </div>
                {user.role === 'owner' && (
                   <Link to="/owner-dashboard" style={{ textDecoration: 'none' }}>
                     <button type="button" style={{ color: 'var(--do-purple)' }}>
                        <FontAwesomeIcon icon={faDashboard} /> Owner Dashboard
                     </button>
                   </Link>
                )}
                <button type="button" onClick={handleLogout}>
                  <FontAwesomeIcon icon={faSignOutAlt} /> Sign out
                </button>
              </div>
            )}
          </div>

          <button className="do-mobile-menu" type="button" onClick={() => setMobileMenu(!mobileMenu)}>
            <FontAwesomeIcon icon={mobileMenu ? faTimes : faBars} />
          </button>
        </div>
      </header>

      <main id="top">
        <section className="do-hero">
          <div className="do-hero-content">
            <div className="do-eyebrow">
              <span></span> YOUR JOURNEY, YOUR WAY
            </div>
            <h1>Find the right car.<br /><span>Enjoy the journey.</span></h1>
            <p>Discover cars from trusted owners and find the perfect ride for your next trip.</p>
            <div className="do-hero-points">
              <span><FontAwesomeIcon icon={faCheckCircle} /> Easy booking</span>
              <span><FontAwesomeIcon icon={faShieldAlt} /> Owner-confirmed reservations</span>
            </div>
          </div>

          <div className="do-hero-art">
            <div className="do-hero-orbit"></div>
            <div className="do-hero-image">
              <img src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1100&q=85" alt="Premium car" />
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

        <section className="do-cars-section" id="cars" style={{ marginTop: '50px' }}>
          
          {/* Professional 4-Pillar Search Panel */}
          <div className="do-search-panel" style={{ marginBottom: '40px' }}>
            <div className="do-search-field">
              <span className="do-search-icon"><FontAwesomeIcon icon={faSearch} /></span>
              <div>
                <label>Search</label>
                <input
                  type="text"
                  placeholder="Model or location..."
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                />
              </div>
            </div>

            <div className="do-search-field">
              <span className="do-search-icon"><FontAwesomeIcon icon={faCar} /></span>
              <div>
                <label>Brand</label>
                <select
                  value={selectedBrand}
                  onChange={(e) => setSelectedBrand(e.target.value)}
                  className="do-custom-select"
                >
                  {availableBrands.map(brand => (
                    <option key={brand} value={brand}>{brand}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="do-search-field">
              <span className="do-search-icon"><FontAwesomeIcon icon={faSliders} /></span>
              <div>
                <label>Body Type</label>
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="do-custom-select"
                >
                  <option value="All Types">All Types</option>
                  <option value="Sedan">Sedan</option>
                  <option value="SUV">SUV</option>
                  <option value="Van">Van</option>
                  <option value="Luxury">Luxury</option>
                </select>
              </div>
            </div>

            <div className="do-search-field">
              <span className="do-search-icon"><FontAwesomeIcon icon={faMoneyBillWave} /></span>
              <div>
                <label>Price Range</label>
                <select
                  value={priceRange}
                  onChange={(e) => setPriceRange(e.target.value)}
                  className="do-custom-select"
                >
                  <option value="All Prices">Any Price</option>
                  <option value="Under 3000">Under ৳3,000</option>
                  <option value="3000 - 5000">৳3,000 - ৳5,000</option>
                  <option value="Over 5000">Over ৳5,000</option>
                </select>
              </div>
            </div>

            <button 
              type="button" 
              className="do-search-button" 
              onClick={() => {}}
            >
              <FontAwesomeIcon icon={faSearch} /> Filter
            </button>
          </div>

          <div className="do-section-heading">
            <div>
              <span className="do-section-kicker">DISCOVER YOUR NEXT RIDE</span>
              <h2>Explore available cars</h2>
              <p>Choose a car that fits your plans and your budget.</p>
            </div>
          </div>

          {error && <div className="do-alert">{error}</div>}

          {loading ? (
            <div className="do-state-card">Finding cars for you...</div>
          ) : filteredCars.length > 0 ? (
            <div className="do-car-grid">
              {filteredCars.map((car) => {
                const isOwnCar = user.role === 'owner' && car.ownerEmail === user.email;
                return (
                  <article className="do-car-card" key={car._id}>
                    <div className="do-car-photo">
                      <img
                        src={car.image?.startsWith('http') ? car.image : car.image}
                        alt={car.carName}
                        onError={(e) => { e.currentTarget.src = 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=900&q=80'; }}
                      />
                      <span className="do-available-badge"><span></span> Listed</span>
                      <button
                        type="button"
                        className={`do-favorite-button ${favorites.includes(car._id) ? 'is-favorite' : ''}`}
                        onClick={() => toggleFavorite(car._id)}
                      >
                        <FontAwesomeIcon icon={faHeart} />
                      </button>
                    </div>

                    <div className="do-car-content">
                      <div className="do-car-title-row">
                        <h3>{car.carName}</h3>
                      </div>
                      <p className="do-car-location">
                        <FontAwesomeIcon icon={faMapMarkerAlt} /> {car.location}
                      </p>
                      <div className="do-car-divider"></div>
                      <div className="do-car-bottom">
                        <div className="do-car-price">
                          <strong>৳{Number(car.price).toLocaleString('en-BD')}</strong>
                          <span>/ day</span>
                        </div>
                        {isOwnCar ? (
                          <span style={{ fontSize: '13px', color: '#888', fontWeight: '600' }}>Your car</span>
                        ) : (
                          <Link to={`/book/${car._id}`} className="do-book-button">
                            Book now <FontAwesomeIcon icon={faArrowRight} />
                          </Link>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="do-state-card do-empty-card">
              <span><FontAwesomeIcon icon={faCarSide} /></span>
              <h3>No cars found</h3>
              <p>Try changing your search terms, brand, or price filter.</p>
              <button type="button" onClick={() => { setSearchText(''); setSelectedBrand('All Brands'); setSelectedType('All Types'); setPriceRange('All Prices'); }}>Clear Filters</button>
            </div>
          )}
        </section>

        <section className="do-favorites-section" id="favorites">
          <div className="do-section-heading">
            <div>
              <span className="do-section-kicker">YOUR SHORTLIST</span>
              <h2>Your favorite cars</h2>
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

        <section className="do-favorites-section" id="my-bookings" style={{ marginBottom: '100px' }}>
          <div className="do-section-heading">
            <div>
              <span className="do-section-kicker">YOUR ACCOUNT</span>
              <h2>My bookings</h2>
            </div>
          </div>

          {loadingBookings ? (
            <div className="do-state-card">Loading your bookings...</div>
          ) : myBookings.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              {myBookings.map(booking => (
                <div key={booking._id} style={{ background: '#fff', border: '1px solid #efedf3', borderRadius: '16px', padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
                  <div>
                    <h3 style={{ margin: '0 0 6px 0', fontSize: '18px', color: 'var(--do-text)' }}>{booking.carName}</h3>
                    <p style={{ margin: 0, fontSize: '13px', color: 'var(--do-muted)' }}>
                      <FontAwesomeIcon icon={faCalendarAlt} /> {formatDate(booking.pickUpDate)} to {formatDate(booking.returnDate)}
                    </p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                    <strong style={{ fontSize: '18px', color: 'var(--do-purple)' }}>৳ {booking.totalPrice}</strong>
                    <span style={{ 
                      padding: '6px 12px', borderRadius: '30px', fontSize: '11px', fontWeight: '800', textTransform: 'uppercase',
                      background: booking.status === 'Confirmed' ? '#dcfce7' : booking.status === 'Rejected' ? '#fee2e2' : '#fef3c7',
                      color: booking.status === 'Confirmed' ? '#166534' : booking.status === 'Rejected' ? '#991b1b' : '#92400e'
                    }}>
                      {booking.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="do-state-card" style={{ textAlign: 'left', padding: '30px', borderStyle: 'solid', borderColor: '#efedf3', background: '#fafafa', color: '#888' }}>
              You have no bookings yet. Choose a car to get started.
            </div>
          )}
        </section>
      </main>

      <footer className="do-footer">
        <Link to="/home" className="do-brand">
          <span className="do-brand-icon"><FontAwesomeIcon icon={faCarSide} /><span className="do-brand-accent"></span></span>
          <span>Drive<span>On</span></span>
        </Link>
        <p>Find your ride. Enjoy your journey.</p>
        <span>© {new Date().getFullYear()} DriveOn. All rights reserved.</span>
      </footer>
    </div>
  );
}