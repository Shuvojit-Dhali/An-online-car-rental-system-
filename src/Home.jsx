import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMapMarkerAlt, faCalendarAlt, faSearch } from '@fortawesome/free-solid-svg-icons';

export default function Home() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [cars, setCars] = useState([]);

  useEffect(() => {
    const loggedInUser = JSON.parse(localStorage.getItem('user'));
    if (!loggedInUser) {
      navigate('/');
    } else {
      setUser(loggedInUser);
      fetchAllCars();
    }
  }, [navigate]);

  const fetchAllCars = async () => {
    try {
      const res = await fetch('/api/all-cars');
      const data = await res.json();
      if (res.ok) setCars(data);
    } catch (error) {
      console.error("Failed to fetch cars", error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/');
  };

  if (!user) return null;

  return (
    <div className="home-page">
      {/* 1. Navbar */}
      <nav className="home-navbar">
        <h2>DriveOn</h2>
        <div className="home-nav-center">
          <a href="#" className="active">Home</a>
          <a href="#">Cars</a>
          <a href="#">Bookings</a>
        </div>
        <div className="home-nav-links">
          <span className="user-greeting">Hi, {user.name} ({user.role})</span>
          {user.role === 'owner' && (
            <Link to="/owner-dashboard" className="btn-outline">Owner Dashboard</Link>
          )}
          <button onClick={handleLogout} className="btn-text">Logout</button>
        </div>
      </nav>
      
      {/* 2. Hero Header */}
      <div className="home-hero">
        <h1>Welcome back, {user.name}!</h1>
        <p>Ready for your next adventure? Find the perfect car for your trip.</p>
      </div>

      {/* 3. Search Bar */}
      <div className="home-search-container">
        <div className="home-search-bar">
          <div className="home-search-field">
            <FontAwesomeIcon icon={faMapMarkerAlt} className="icon" />
            <div>
              <label>Location</label>
              <input type="text" placeholder="e.g., Dhaka" />
            </div>
          </div>
          <div className="home-search-field">
            <FontAwesomeIcon icon={faCalendarAlt} className="icon" />
            <div>
              <label>Pick-up Date</label>
              <input type="date" />
            </div>
          </div>
          <div className="home-search-field">
            <FontAwesomeIcon icon={faCalendarAlt} className="icon" />
            <div>
              <label>Return Date</label>
              <input type="date" />
            </div>
          </div>
          <button className="home-search-btn">
            <FontAwesomeIcon icon={faSearch} /> Search
          </button>
        </div>
      </div>

      {/* 4. Available Cars */}
      <div className="home-cars-section">
        <h2>Available Cars</h2>
        
        {cars.length > 0 ? (
          <div className="home-car-grid">
            {cars.map((car) => (
              <div className="home-car-card" key={car._id}>
                <img src={car.image} alt={car.carName} />
                <div className="home-car-card-content">
                  <h3>{car.carName}</h3>
                  <p className="home-car-location"><FontAwesomeIcon icon={faMapMarkerAlt} /> {car.location}</p>
                  <div className="home-car-footer">
                    <p className="home-car-price">৳ {car.price} <span>/ day</span></p>
                    <Link to={`/book/${car._id}`} className="btn-primary">Book Now</Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="home-empty-state">
            <p>No cars have been listed yet. Check back soon!</p>
          </div>
        )}
      </div>
    </div>
  );
}