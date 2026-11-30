import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMapMarkerAlt, faPhone, faIdCard, faCalendarAlt, faArrowLeft } from '@fortawesome/free-solid-svg-icons';

export default function BookingPage() {
  const { carId } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [car, setCar] = useState(null);
  
  // Form State
  const [renterPhone, setRenterPhone] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [pickUpDate, setPickUpDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const loggedInUser = JSON.parse(localStorage.getItem('user'));
    if (!loggedInUser) {
      navigate('/login');
      return;
    }
    setUser(loggedInUser);

    const fetchCar = async () => {
      try {
        const res = await fetch('/api/all-cars');
        const data = await res.json();
        const selectedCar = data.find(c => c._id === carId);
        setCar(selectedCar);
      } catch (error) {
        console.log(error);
      }
    };
    fetchCar();
  }, [carId, navigate]);

  const calculateTotal = () => {
    if (!pickUpDate || !returnDate || !car) return 0;
    const start = new Date(pickUpDate);
    const end = new Date(returnDate);
    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    return days > 0 ? days * car.price : 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const totalPrice = calculateTotal();
    
    if (totalPrice <= 0) {
      return setMessage("Return date must be after pick-up date.");
    }

    const bookingData = {
      carId: car._id,
      ownerEmail: car.ownerEmail,
      carName: car.carName,
      pricePerDay: car.price,
      renterName: user.name,
      renterEmail: user.email,
      renterPhone,
      licenseNumber,
      pickUpDate,
      returnDate,
      totalPrice
    };

    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bookingData)
      });

      if (response.ok) {
        setMessage('Booking request sent successfully! The owner will contact you soon.');
        setTimeout(() => navigate('/home'), 3000);
      } else {
        setMessage('Failed to book car.');
      }
    } catch (error) {
      setMessage('Failed to connect to server.');
    }
  };

  if (!user || !car) return <div style={{padding: '50px', textAlign: 'center'}}>Loading...</div>;

  return (
    <div className="booking-page">
      <nav className="home-navbar">
        <h2>DriveOn</h2>
        <div className="home-nav-links">
          <Link to="/home" className="btn-text back-btn">
            <FontAwesomeIcon icon={faArrowLeft} style={{marginRight: '8px'}} /> Back to Home
          </Link>
        </div>
      </nav>

      <div className="booking-container">
        
        {/* Left Side: Car Details Card */}
        <div className="booking-car-card">
          <img src={car.image} alt={car.carName} className="booking-car-image" />
          <div className="booking-car-info">
            <h2>{car.carName}</h2>
            <p className="car-location"><FontAwesomeIcon icon={faMapMarkerAlt} /> {car.location}</p>
            <div className="price-tag">৳ {car.price} <span>/ day</span></div>
            
            <div className="owner-contact-box">
              <h4>Owner Contact</h4>
              <p><FontAwesomeIcon icon={faPhone} /> {car.contact}</p>
            </div>
          </div>
        </div>

        {/* Right Side: Booking Form Card */}
        <div className="booking-form-card">
          <h2>Confirm Your Booking</h2>
          <p className="subtitle">Please provide your details to complete the reservation.</p>
          
          {message && <div className={`message-box ${message.includes('success') ? 'success' : 'error'}`}>{message}</div>}
          
          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-row">
              <div className="input-group">
                <label>Your Name</label>
                <input type="text" value={user.name} disabled className="disabled-input" />
              </div>
              <div className="input-group">
                <label>Email Address</label>
                <input type="email" value={user.email} disabled className="disabled-input" />
              </div>
            </div>

            <div className="form-row">
              <div className="input-group">
                <label><FontAwesomeIcon icon={faPhone} /> Phone Number</label>
                <input type="tel" placeholder="017XXXXXXXX" value={renterPhone} onChange={(e) => setRenterPhone(e.target.value)} required />
              </div>
              <div className="input-group">
                <label><FontAwesomeIcon icon={faIdCard} /> Driving License</label>
                <input type="text" placeholder="License Number" value={licenseNumber} onChange={(e) => setLicenseNumber(e.target.value)} required />
              </div>
            </div>

            <div className="form-row">
              <div className="input-group">
                <label><FontAwesomeIcon icon={faCalendarAlt} /> Pick-up Date</label>
                <input type="date" value={pickUpDate} onChange={(e) => setPickUpDate(e.target.value)} required />
              </div>
              <div className="input-group">
                <label><FontAwesomeIcon icon={faCalendarAlt} /> Return Date</label>
                <input type="date" value={returnDate} onChange={(e) => setReturnDate(e.target.value)} required />
              </div>
            </div>

            <div className="total-price-box">
              <span>Total Price</span>
              <h3>৳ {calculateTotal()}</h3>
            </div>

            <button type="submit" className="btn-primary w-100 confirm-btn">
              Send Booking Request
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}