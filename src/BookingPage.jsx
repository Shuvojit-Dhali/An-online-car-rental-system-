import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faMapMarkerAlt,
  faPhone,
  faIdCard,
  faCalendarAlt,
  faArrowLeft,
  faCarSide,
  faCheckCircle,
  faInfoCircle,
  faShieldAlt
} from '@fortawesome/free-solid-svg-icons';

const today = new Date().toISOString().split('T')[0];

export default function BookingPage() {
  const { carId } = useParams();
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [car, setCar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [renterPhone, setRenterPhone] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [pickUpDate, setPickUpDate] = useState('');
  const [returnDate, setReturnDate] = useState('');

  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');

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

    const loadCar = async () => {
      try {
        const response = await fetch('/api/all-cars');
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Could not load car details.');
        }

        const selectedCar = data.find((item) => item._id === carId);

        if (!selectedCar) {
          setMessage('This car could not be found. It may have been removed.');
          setMessageType('error');
        } else {
          setCar(selectedCar);
        }
      } catch (error) {
        setMessage(error.message || 'Could not connect to the server.');
        setMessageType('error');
      } finally {
        setLoading(false);
      }
    };

    loadCar();
  }, [carId, navigate]);

  const calculateDays = () => {
    if (!pickUpDate || !returnDate) return 0;

    const start = new Date(`${pickUpDate}T00:00:00`);
    const end = new Date(`${returnDate}T00:00:00`);

    return Math.ceil((end - start) / 86400000);
  };

  const calculateTotal = () => {
    if (!car) return 0;

    const days = calculateDays();
    return days > 0 ? days * Number(car.price) : 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setMessage('');
    setMessageType('');

    if (!pickUpDate || !returnDate) {
      setMessage('Please select both pickup and return dates.');
      setMessageType('error');
      return;
    }

    if (pickUpDate < today) {
      setMessage('Pickup date cannot be in the past.');
      setMessageType('error');
      return;
    }

    if (returnDate <= pickUpDate) {
      setMessage('Return date must be after pickup date.');
      setMessageType('error');
      return;
    }

    if (!renterPhone.trim() || !licenseNumber.trim()) {
      setMessage('Please provide your phone number and driving license.');
      setMessageType('error');
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          carId: car._id,
          renterEmail: user.email,
          renterPhone: renterPhone.trim(),
          licenseNumber: licenseNumber.trim(),
          pickUpDate,
          returnDate
        })
      });

      const data = await response.json();

      if (response.ok) {
        setMessage(
          data.message ||
            'Your booking request has been submitted. Wait for the owner to confirm it.'
        );
        setMessageType('success');
      } else {
        setMessage(
          data.message ||
            'Your booking request could not be submitted. Please try again.'
        );
        setMessageType('error');
      }
    } catch (error) {
      setMessage('Could not connect to the server. Please try again.');
      setMessageType('error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !user) {
    return <div className="booking-loading">Loading booking details...</div>;
  }

  if (!car) {
    return (
      <div className="booking-loading">
        <h2>Car not available</h2>
        <p>{message || 'This car could not be found.'}</p>
        <Link to="/home" className="btn-primary">Back to cars</Link>
      </div>
    );
  }

  return (
    <div className="booking-page">
      <nav className="home-navbar">
        <Link to="/home" className="booking-brand">DriveOn</Link>
        <Link to="/home" className="btn-text back-btn">
          <FontAwesomeIcon icon={faArrowLeft} /> Back to Home
        </Link>
      </nav>

      <div className="booking-heading">
        <span>DRIVEON RESERVATION</span>
        <h1>Book your next ride</h1>
        <p>Review the car details and send a booking request to its owner.</p>
      </div>

      <div className="booking-container">
        <div className="booking-car-card">
          <div className="booking-image-wrap">
            <img
              src={car.image}
              alt={car.carName}
              className="booking-car-image"
            />
          </div>

          <div className="booking-car-info">
            <span className="booking-listing-label">
              <FontAwesomeIcon icon={faCarSide} /> DRIVEON LISTING
            </span>

            <h2>{car.carName}</h2>

            <p className="car-location">
              <FontAwesomeIcon icon={faMapMarkerAlt} /> {car.location}
            </p>

            <div className="price-tag">
              ৳ {Number(car.price).toLocaleString('en-BD')}
              <span> / day</span>
            </div>

            <div className="booking-owner-info">
              <h4>Owner contact</h4>
              <p><FontAwesomeIcon icon={faPhone} /> {car.contact}</p>
            </div>

            <div className="booking-note">
              <FontAwesomeIcon icon={faInfoCircle} />
              Your booking is not final until the car owner confirms your request.
            </div>
          </div>
        </div>

        <div className="booking-form-card">
          <div className="booking-form-heading">
            <span>YOUR RESERVATION</span>
            <h2>Booking details</h2>
            <p>Enter your contact details and travel dates.</p>
          </div>

          {message && (
            <div className={`booking-feedback ${messageType}`}>
              <FontAwesomeIcon
                icon={messageType === 'success' ? faCheckCircle : faInfoCircle}
              />
              <span>{message}</span>
            </div>
          )}

          {messageType !== 'success' && (
            <form onSubmit={handleSubmit} className="auth-form">
              <div className="booking-user-summary">
                <div>
                  <span>Renter name</span>
                  <strong>{user.name}</strong>
                </div>
                <div>
                  <span>Email address</span>
                  <strong>{user.email}</strong>
                </div>
              </div>

              <div className="form-row">
                <div className="input-group">
                  <label><FontAwesomeIcon icon={faPhone} /> Phone number</label>
                  <input
                    type="tel"
                    placeholder="01XXXXXXXXX"
                    value={renterPhone}
                    onChange={(e) => setRenterPhone(e.target.value)}
                    required
                  />
                </div>

                <div className="input-group">
                  <label><FontAwesomeIcon icon={faIdCard} /> Driving license</label>
                  <input
                    type="text"
                    placeholder="Enter license number"
                    value={licenseNumber}
                    onChange={(e) => setLicenseNumber(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="booking-date-heading">
                <FontAwesomeIcon icon={faCalendarAlt} />
                Select rental dates
              </div>

              <div className="form-row">
                <div className="input-group">
                  <label>Pickup date</label>
                  <input
                    type="date"
                    min={today}
                    value={pickUpDate}
                    onChange={(e) => {
                      setPickUpDate(e.target.value);
                      if (returnDate && e.target.value >= returnDate) {
                        setReturnDate('');
                      }
                    }}
                    required
                  />
                </div>

                <div className="input-group">
                  <label>Return date</label>
                  <input
                    type="date"
                    min={pickUpDate || today}
                    value={returnDate}
                    onChange={(e) => setReturnDate(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="booking-price-summary">
                <div>
                  <span>Rental duration</span>
                  <strong>{calculateDays() > 0 ? `${calculateDays()} day(s)` : 'Select dates'}</strong>
                </div>
                <div>
                  <span>Daily rate</span>
                  <strong>৳ {Number(car.price).toLocaleString('en-BD')}</strong>
                </div>
                <div className="booking-grand-total">
                  <span>Estimated total</span>
                  <strong>৳ {calculateTotal().toLocaleString('en-BD')}</strong>
                </div>
              </div>

              <button
                type="submit"
                className="btn-primary w-100 confirm-btn"
                disabled={submitting}
              >
                {submitting ? 'Sending request...' : 'Send booking request'}
              </button>

              <p className="booking-secure-note">
                <FontAwesomeIcon icon={faShieldAlt} />
                Your request will be sent to the car owner for approval.
              </p>
            </form>
          )}

          {messageType === 'success' && (
            <div className="booking-success-actions">
              <Link to="/home" className="btn-primary">Explore more cars</Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}