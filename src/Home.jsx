
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Home.css';

export default function Home() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [cars, setCars] = useState([]);
  const [search, setSearch] = useState('');
  const [favorites, setFavorites] = useState([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = JSON.parse(localStorage.getItem('user') || 'null');

    if (!savedUser || savedUser.role !== 'renter') {
      navigate('/login');
      return;
    }

    setUser(savedUser);

    fetch('/api/cars')
      .then(res => {
        if (!res.ok) throw new Error('Unable to load cars');
        return res.json();
      })
      .then(data => setCars(data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, [navigate]);

  const logout = () => {
    localStorage.removeItem('user');
    navigate('/');
  };

  const toggleFavorite = (id) => {
    setFavorites(prev =>
      prev.includes(id)
        ? prev.filter(item => item !== id)
        : [...prev, id]
    );
  };

  const filteredCars = cars.filter(car =>
    `${car.carName || ''} ${car.location || ''}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  if (!user) return null;

  return (
    <div className="figma-home">

      <header className="figma-header">
        <button
          className="figma-menu-btn"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          ☰
        </button>

        <div className="figma-logo">DriveOn</div>

        <div className="figma-header-right">
          <span className="figma-user-avatar">
            {user.name?.charAt(0).toUpperCase()}
          </span>
          <span className="figma-user-name">{user.name}</span>
          <button className="figma-profile-arrow" onClick={logout}>
            Logout
          </button>
        </div>
      </header>

      {menuOpen && (
        <div className="figma-menu-panel">
          <button onClick={() => setMenuOpen(false)}>✕ Close</button>
          <a href="#available-cars">Available Cars</a>
          <button onClick={logout}>Logout</button>
        </div>
      )}

      <main className="figma-main">

        <div className="figma-search-area">
          <div className="figma-search-box">
            <span className="figma-search-icon">⌕</span>
            <input
              type="text"
              placeholder="Search for your favourite car..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            <span className="figma-filter-icon">☷</span>
          </div>
        </div>

        <section className="figma-car-section" id="available-cars">

          <div className="figma-section-title">
            <div>
              <p>WELCOME BACK, {user.name?.toUpperCase()}</p>
              <h1>Find Your Perfect Ride</h1>
            </div>
            <span>{filteredCars.length} Cars</span>
          </div>

          {loading ? (
            <div className="figma-message">Loading available cars...</div>
          ) : filteredCars.length === 0 ? (
            <div className="figma-message">
              {search
                ? 'No cars found. Try another search.'
                : 'No cars available right now. Please check back later.'}
            </div>
          ) : (

            <div className="figma-car-grid">

              {filteredCars.map((car, index) => (
                <article className="figma-car-card" key={car._id || index}>

                  <div className="figma-car-image">
                    <img
                      src={car.image}
                      alt={car.carName || 'Rental car'}
                      onError={e => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />

                    <span className="figma-car-badge">FOR RENT</span>

                    <button
                      className={`figma-favourite ${
                        favorites.includes(car._id) ? 'active' : ''
                      }`}
                      onClick={() => toggleFavorite(car._id)}
                    >
                      {favorites.includes(car._id) ? '♥' : '♡'}
                    </button>

                    <span className="figma-location-icon">📍</span>
                  </div>

                  <div className="figma-car-details">
                    <h3>{car.carName}</h3>

                    <p className="figma-car-location">
                      📍 {car.location || 'Location not specified'}
                    </p>

                    <div className="figma-price-row">
                      <span>Price:</span>
                      <strong>৳{car.price}/day</strong>
                    </div>

                    <div className="figma-card-bottom">
                      <span>DriveOn Rental</span>
                      <span className="figma-car-status">
                        Available
                      </span>
                    </div>
                  </div>

                </article>
              ))}

            </div>
          )}

        </section>

        <footer className="figma-home-footer">
          <span>DriveOn</span>
          <p>Your Journey, Your Way!</p>
        </footer>

      </main>
    </div>
  );
}
