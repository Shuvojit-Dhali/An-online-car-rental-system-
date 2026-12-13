import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMapMarkerAlt, faPhone, faIdCard, faCalendarAlt, faCarSide, faCheckCircle, faTimes, faBuilding } from '@fortawesome/free-solid-svg-icons';
import './Home.css';
import { API_URL } from './api';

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
    try { loggedInUser = JSON.parse(localStorage.getItem('user')); } catch { loggedInUser = null; }

    if (!loggedInUser) { navigate('/login'); return; }
    setUser(loggedInUser);

    const loadCar = async () => {
      try {
        const response = await fetch(`${API_URL}/api/all-cars`);
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Could not load car details.');
        const selectedCar = data.find((item) => item._id === carId);
        if (!selectedCar) { setMessage('This car could not be found.'); setMessageType('error'); } else { setCar(selectedCar); }
      } catch (error) {
        setMessage(error.message || 'Could not connect to the server.'); setMessageType('error');
      } finally { setLoading(false); }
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
    setMessage(''); setMessageType('');

    if (!pickUpDate || !returnDate) { setMessage('Please select dates.'); setMessageType('error'); return; }
    if (pickUpDate < today) { setMessage('Date cannot be in the past.'); setMessageType('error'); return; }
    if (returnDate <= pickUpDate) { setMessage('Return date must be after pickup.'); setMessageType('error'); return; }
    if (!renterPhone.trim() || !licenseNumber.trim()) { setMessage('Please provide contact info.'); setMessageType('error'); return; }

    setSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/api/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ carId: car._id, renterEmail: user.email, renterPhone: renterPhone.trim(), licenseNumber: licenseNumber.trim(), pickUpDate, returnDate })
      });

      const data = await response.json();
      if (response.ok) { setMessage(data.message); setMessageType('success'); } 
      else { setMessage(data.message); setMessageType('error'); }
    } catch (error) {
      setMessage('Could not connect.'); setMessageType('error');
    } finally { setSubmitting(false); }
  };

  if (loading || !user) return <div style={{ background: '#111', height: '100vh', color: '#fff', display: 'grid', placeItems: 'center' }}>Loading...</div>;

  return (
    <>
      {/* BACKGROUND WEBSITE (Visible & Blurred) */}
      <div className="driveon-home" style={{ filter: 'blur(4px)', pointerEvents: 'none', height: '100vh', overflow: 'hidden' }}>
        <header className="do-header">
          <div className="do-brand">
            <span className="do-brand-icon"><FontAwesomeIcon icon={faCarSide} /></span>
            <span>Drive<span>On</span></span>
          </div>
        </header>
        <div style={{ padding: '50px 10%' }}>
           <div className="do-hero-content">
              <div className="do-eyebrow"><span></span> YOUR JOURNEY, YOUR WAY</div>
              <h1>Find the right car.<br /><span>Enjoy the journey.</span></h1>
           </div>
           <div className="do-car-grid" style={{ marginTop: '40px' }}>
             {[1,2,3].map(i => <div key={i} style={{ height: '300px', background: '#fff', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}></div>)}
           </div>
        </div>
      </div>

      {/* MODAL OVERLAY */}
      <div className="booking-modal-overlay">
        <div className="booking-modal-content">
          
          <button className="booking-modal-close" onClick={() => navigate('/home')}><FontAwesomeIcon icon={faTimes} /></button>

          <span className="booking-kicker">RESERVE YOUR CAR</span>
          <h2 className="booking-title">{car?.carName}</h2>
          <p className="booking-price">৳{Number(car?.price).toLocaleString('en-BD')} per day</p>

          {message && (
            <div style={{ padding: '10px', borderRadius: '8px', marginBottom: '15px', fontSize: '12px', fontWeight: '600', background: messageType === 'success' ? '#e8f5e9' : '#ffebee', color: messageType === 'success' ? '#2e7d32' : '#c62828' }}>
              {message}
            </div>
          )}

          {messageType !== 'success' ? (
            <form onSubmit={handleSubmit} className="booking-form">
              
              <div className="input-group">
                <label><FontAwesomeIcon icon={faMapMarkerAlt} /> Pickup Location</label>
                <div style={{ background: '#f8fafc', padding: '14px', borderRadius: '8px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <FontAwesomeIcon icon={faBuilding} style={{ color: '#94a3b8' }} />
                  <strong style={{ color: '#334155', fontSize: '14px' }}>{car?.location}</strong>
                </div>
              </div>

              <div className="form-row">
                <div className="input-group">
                  <label><FontAwesomeIcon icon={faCalendarAlt} /> Pickup date</label>
                  <input type="date" min={today} value={pickUpDate} onChange={(e) => { setPickUpDate(e.target.value); if (returnDate && e.target.value >= returnDate) setReturnDate(''); }} required />
                </div>
                <div className="input-group">
                  <label><FontAwesomeIcon icon={faCalendarAlt} /> Return date</label>
                  <input type="date" min={pickUpDate || today} value={returnDate} onChange={(e) => setReturnDate(e.target.value)} required />
                </div>
              </div>

              <div className="form-row">
                <div className="input-group">
                  <label><FontAwesomeIcon icon={faPhone} /> Phone number</label>
                  <input type="tel" placeholder="01XXXXXXXXX" value={renterPhone} onChange={(e) => setRenterPhone(e.target.value)} required />
                </div>
                <div className="input-group">
                  <label><FontAwesomeIcon icon={faIdCard} /> Driving license</label>
                  <input type="text" placeholder="License number" value={licenseNumber} onChange={(e) => setLicenseNumber(e.target.value)} required />
                </div>
              </div>

              <div className="booking-total-box">
                <span>Estimated total</span>
                <strong>৳{calculateTotal().toLocaleString('en-BD')}</strong>
              </div>

              <button type="submit" className="booking-submit-btn" disabled={submitting}>{submitting ? 'Sending...' : 'Confirm booking request'}</button>
            </form>
          ) : (
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <FontAwesomeIcon icon={faCheckCircle} style={{ fontSize: '48px', color: '#166534', marginBottom: '20px' }} />
              <h3 style={{ marginBottom: '10px' }}>Booking Requested!</h3>
              <p style={{ color: '#666', fontSize: '14px', marginBottom: '20px' }}>Your request has been sent to the owner. You will receive an email once it is confirmed.</p>
              <button onClick={() => navigate('/home')} className="booking-submit-btn">Back to Home</button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}