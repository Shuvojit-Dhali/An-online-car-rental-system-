import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCar,
  faMoneyBillWave,
  faPhone,
  faMapMarkerAlt,
  faPlus,
  faImage,
  faCalendarAlt,
  faCheckCircle,
  faTimesCircle,
  faEnvelope,
  faClock,
  faRefresh,
  faCarSide
} from '@fortawesome/free-solid-svg-icons';
import './OwnerDashboard.css';
import './Home.css'; // Ensure Home styles are loaded for the logo

export default function OwnerDashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [carName, setCarName] = useState('');
  const [price, setPrice] = useState('');
  const [contact, setContact] = useState('');
  const [location, setLocation] = useState('');
  const [image, setImage] = useState(null);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [myCars, setMyCars] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  const fetchMyCars = useCallback(async (email) => {
    try {
      const response = await fetch(`/api/cars/${encodeURIComponent(email)}`);
      const data = await response.json();
      if (response.ok) {
        setMyCars(data);
      }
    } catch (error) {
      console.error('Could not load cars:', error);
    }
  }, []);

  const fetchBookings = useCallback(async (email) => {
    setLoadingBookings(true);
    try {
      const response = await fetch(
        `/api/bookings/owner/${encodeURIComponent(email)}`
      );
      const data = await response.json();

      if (response.ok) {
        setBookings(data);
      } else {
        setMessage(data.message || 'Could not load booking requests.');
        setMessageType('error');
      }
    } catch (error) {
      console.error('Could not load bookings:', error);
      setMessage('Could not connect to the server.');
      setMessageType('error');
    } finally {
      setLoadingBookings(false);
    }
  }, []);

  useEffect(() => {
    let loggedInUser;
    try {
      loggedInUser = JSON.parse(localStorage.getItem('user'));
    } catch {
      loggedInUser = null;
    }

    if (!loggedInUser || loggedInUser.role !== 'owner') {
      navigate('/login');
      return;
    }

    setUser(loggedInUser);
    fetchMyCars(loggedInUser.email);
    fetchBookings(loggedInUser.email);
  }, [navigate, fetchMyCars, fetchBookings]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!image) {
      setMessage('Please upload a car photo.');
      setMessageType('error');
      return;
    }

    const formData = new FormData();
    formData.append('ownerEmail', user.email);
    formData.append('carName', carName);
    formData.append('price', price);
    formData.append('contact', contact);
    formData.append('location', location);
    formData.append('image', image);

    try {
      const response = await fetch('/api/cars', {
        method: 'POST',
        body: formData
      });

      const data = await response.json();

      if (response.ok) {
        setMessage('Your car has been listed successfully!');
        setMessageType('success');
        setCarName('');
        setPrice('');
        setContact('');
        setLocation('');
        setImage(null);
        e.target.reset();
        fetchMyCars(user.email);
      } else {
        setMessage(data.message || 'Failed to list your car.');
        setMessageType('error');
      }
    } catch (error) {
      setMessage('Could not connect to the server.');
      setMessageType('error');
    }
  };

  const handleBookingAction = async (bookingId, action) => {
    const actionName = action === 'confirm' ? 'confirm' : 'reject';

    const confirmed = window.confirm(
      action === 'confirm'
        ? 'Are you sure you want to confirm this booking? The selected dates will be reserved for this renter.'
        : 'Are you sure you want to reject this booking?'
    );

    if (!confirmed) return;

    setProcessingId(bookingId);
    setMessage('');

    try {
      const response = await fetch(
        `/api/bookings/${bookingId}/${actionName}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            ownerEmail: user.email
          })
        }
      );

      const data = await response.json();

      if (response.ok) {
        setMessage(data.message || `Booking ${actionName}ed successfully.`);
        setMessageType('success');
        await fetchBookings(user.email);
      } else {
        setMessage(data.message || `Could not ${actionName} booking.`);
        setMessageType('error');
        await fetchBookings(user.email);
      }
    } catch (error) {
      setMessage('Could not connect to the server. Please try again.');
      setMessageType('error');
    } finally {
      setProcessingId(null);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/login');
  };

  const formatDate = (date) => {
    if (!date) return 'Not specified';
    return new Date(`${date}T00:00:00`).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const getStatusClass = (status) => {
    if (status === 'Confirmed') return 'booking-status confirmed';
    if (status === 'Rejected') return 'booking-status rejected';
    if (status === 'Completed') return 'booking-status completed';
    return 'booking-status pending';
  };

  if (!user) return null;

  const pendingCount = bookings.filter(
    (booking) => booking.status === 'Pending'
  ).length;

  const confirmedCount = bookings.filter(
    (booking) => booking.status === 'Confirmed'
  ).length;

  return (
    <div className="dashboard-page">
      <nav className="home-navbar" style={{ padding: '20px 50px' }}>
        
        {/* FIXED LOGO - EXACT MATCH TO HOME PAGE */}
        <Link to="/home" className="do-brand" style={{ textDecoration: 'none' }}>
          <span className="do-brand-icon">
            <FontAwesomeIcon icon={faCarSide} />
            <span className="do-brand-accent"></span>
          </span>
          <span style={{ color: '#292833', fontSize: '24px' }}>Drive<span style={{ color: '#5149c9' }}>On</span></span>
        </Link>
        
        <div className="home-nav-links">
          <span className="user-greeting" style={{ color: '#555' }}>Hi, {user.name}</span>
          <button onClick={handleLogout} className="btn-text">Logout</button>
        </div>
      </nav>

      <div className="dashboard-content">
        <div className="dashboard-header">
          <h1>Owner Dashboard</h1>
          <p>Manage your listed cars and booking requests in one place.</p>
        </div>

        {message && (
          <div className={`owner-message ${messageType}`}>
            {message}
          </div>
        )}

        <div className="owner-stats">
          <div className="owner-stat-card">
            <FontAwesomeIcon icon={faCar} />
            <div>
              <h3>{myCars.length}</h3>
              <p>Listed Cars</p>
            </div>
          </div>

          <div className="owner-stat-card">
            <FontAwesomeIcon icon={faClock} />
            <div>
              <h3>{pendingCount}</h3>
              <p>Pending Requests</p>
            </div>
          </div>

          <div className="owner-stat-card">
            <FontAwesomeIcon icon={faCheckCircle} />
            <div>
              <h3>{confirmedCount}</h3>
              <p>Confirmed Bookings</p>
            </div>
          </div>
        </div>

        <section className="owner-section">
          <div className="dashboard-header">
            <h2>Booking Requests</h2>
            <button
              type="button"
              className="refresh-bookings-btn"
              onClick={() => fetchBookings(user.email)}
            >
              <FontAwesomeIcon icon={faRefresh} /> Refresh
            </button>
          </div>

          {loadingBookings ? (
            <div className="owner-empty-state">
              Loading booking requests...
            </div>
          ) : bookings.length === 0 ? (
            <div className="owner-empty-state">
              <FontAwesomeIcon icon={faCalendarAlt} />
              <h3>No booking requests yet</h3>
              <p>When renters request your cars, their booking details will appear here.</p>
            </div>
          ) : (
            <div className="owner-booking-list">
              {bookings.map((booking) => (
                <div className="owner-booking-card" key={booking._id}>
                  <div className="owner-booking-top">
                    <div>
                      <h3>{booking.carName}</h3>
                      <p className="booking-id">Booking ID: {booking._id}</p>
                    </div>
                    <span className={getStatusClass(booking.status)}>
                      {booking.status}
                    </span>
                  </div>

                  <div className="owner-booking-details">
                    <div>
                      <span>Renter</span>
                      <strong>{booking.renterName}</strong>
                    </div>
                    <div>
                      <span>Email</span>
                      <strong>
                        <FontAwesomeIcon icon={faEnvelope} /> {booking.renterEmail}
                      </strong>
                    </div>
                    <div>
                      <span>Phone</span>
                      <strong>
                        <FontAwesomeIcon icon={faPhone} /> {booking.renterPhone}
                      </strong>
                    </div>
                    <div>
                      <span>Driving License</span>
                      <strong>{booking.licenseNumber}</strong>
                    </div>
                    <div>
                      <span>Pick-up Date</span>
                      <strong>{formatDate(booking.pickUpDate)}</strong>
                    </div>
                    <div>
                      <span>Return Date</span>
                      <strong>{formatDate(booking.returnDate)}</strong>
                    </div>
                    <div>
                      <span>Price per Day</span>
                      <strong>৳ {booking.pricePerDay}</strong>
                    </div>
                    <div>
                      <span>Total Amount</span>
                      <strong className="booking-total">
                        ৳ {booking.totalPrice}
                      </strong>
                    </div>
                  </div>

                  {booking.status === 'Pending' && (
                    <div className="owner-booking-actions">
                      <button
                        type="button"
                        className="booking-confirm-btn"
                        disabled={processingId === booking._id}
                        onClick={() => handleBookingAction(booking._id, 'confirm')}
                      >
                        <FontAwesomeIcon icon={faCheckCircle} />
                        {processingId === booking._id ? 'Processing...' : 'Confirm Booking'}
                      </button>

                      <button
                        type="button"
                        className="booking-reject-btn"
                        disabled={processingId === booking._id}
                        onClick={() => handleBookingAction(booking._id, 'reject')}
                      >
                        <FontAwesomeIcon icon={faTimesCircle} />
                        Reject
                      </button>
                    </div>
                  )}

                  {booking.status === 'Confirmed' && (
                    <div className="booking-info-message">
                      <FontAwesomeIcon icon={faCheckCircle} />
                      This booking is confirmed. These dates are reserved for this renter.
                    </div>
                  )}

                  {booking.status === 'Rejected' && (
                    <div className="booking-rejected-message">
                      This booking request was rejected.
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="owner-section">
          <div className="dashboard-header">
            <h2>List a New Car</h2>
            <p>Add your vehicle to DriveOn and receive booking requests.</p>
          </div>

          <div className="dashboard-card">
            <form className="auth-form" onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="input-group">
                  <label>Car Name & Model</label>
                  <div className="input-with-icon">
                    <FontAwesomeIcon icon={faCar} className="icon" />
                    <input
                      type="text"
                      placeholder="e.g. Toyota Axio 2015"
                      value={carName}
                      onChange={(e) => setCarName(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="input-group">
                  <label>Price per Day (৳)</label>
                  <div className="input-with-icon">
                    <FontAwesomeIcon icon={faMoneyBillWave} className="icon" />
                    <input
                      type="number"
                      min="1"
                      placeholder="e.g. 3500"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="form-row">
                <div className="input-group">
                  <label>Contact Number</label>
                  <div className="input-with-icon">
                    <FontAwesomeIcon icon={faPhone} className="icon" />
                    <input
                      type="tel"
                      placeholder="e.g. 017XXXXXXXX"
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="input-group">
                  <label>Pick-up Location</label>
                  <div className="input-with-icon">
                    <FontAwesomeIcon icon={faMapMarkerAlt} className="icon" />
                    <input
                      type="text"
                      placeholder="e.g. Dhanmondi, Dhaka"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="input-group">
                <label>Upload Car Photo</label>
                <div className="input-with-icon">
                  <FontAwesomeIcon icon={faImage} className="icon" />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setImage(e.target.files[0])}
                    required
                  />
                </div>
              </div>

              <button type="submit" className="btn-primary w-100">
                <FontAwesomeIcon icon={faPlus} /> Add Car
              </button>
            </form>
          </div>
        </section>

        <section className="owner-section">
          <div className="dashboard-header">
            <h2>My Listed Cars ({myCars.length})</h2>
          </div>

          <div className="owner-car-grid">
            {myCars.map((car) => (
              <div className="owner-car-card" key={car._id}>
                <img src={car.image} alt={car.carName} />
                <div className="owner-car-info">
                  <h3>{car.carName}</h3>
                  <p>
                    <FontAwesomeIcon icon={faMapMarkerAlt} /> {car.location}
                  </p>
                  <strong>৳ {car.price} / day</strong>
                </div>
              </div>
            ))}
            {myCars.length === 0 && (
              <p>You have not listed any cars yet.</p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}