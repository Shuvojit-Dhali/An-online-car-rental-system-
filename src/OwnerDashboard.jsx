import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCar, faMoneyBillWave, faPhone, faMapMarkerAlt, faPlus, faImage } from '@fortawesome/free-solid-svg-icons';

export default function OwnerDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  
  // Form State
  const [carName, setCarName] = useState('');
  const [price, setPrice] = useState('');
  const [contact, setContact] = useState('');
  const [location, setLocation] = useState('');
  const [image, setImage] = useState(null);
  const [message, setMessage] = useState('');
  
  // List of cars owned by this person
  const [myCars, setMyCars] = useState([]);

  useEffect(() => {
    // Check if user is logged in and is an owner
    const loggedInUser = JSON.parse(localStorage.getItem('user'));
    if (!loggedInUser || loggedInUser.role !== 'owner') {
      navigate('/login'); // Kick them out if not an owner
    } else {
      setUser(loggedInUser);
      fetchMyCars(loggedInUser.email);
    }
  }, [navigate]);

  const fetchMyCars = async (email) => {
    try {
      const res = await fetch(`/api/cars/${email}`);
      const data = await res.json();
      if (res.ok) setMyCars(data);
    } catch (err) {
      console.log(err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    // We use FormData because we are sending a file (image)
    const formData = new FormData();
    formData.append('ownerEmail', user.email);
    formData.append('carName', carName);
    formData.append('price', price);
    formData.append('contact', contact);
    formData.append('location', location);
    if (image) formData.append('image', image);

    try {
      const response = await fetch('/api/cars', {
        method: 'POST',
        body: formData, // Note: Do NOT set Content-Type header when using FormData
      });

      const data = await response.json();

      if (response.ok) {
        setMessage('Car listed successfully!');
        // Clear form
        setCarName(''); setPrice(''); setContact(''); setLocation(''); setImage(null);
        // Refresh list
        fetchMyCars(user.email);
      } else {
        setMessage(data.message || 'Failed to list car');
      }
    } catch (error) {
      setMessage('Failed to connect to server.');
    }
  };

  if (!user) return null; // Don't render until user is loaded

  return (
    <div className="dashboard-page">
      <nav className="navbar">
        <h2>DriveOn <span style={{fontSize: '1rem', fontWeight: 'normal', color: '#666'}}>| Owner Dashboard</span></h2>
        <div className="nav-links">
          <Link to="/" className="btn-text">Back to Home</Link>
        </div>
      </nav>

      <div className="dashboard-content">
        <div className="dashboard-header">
          <h1>Welcome, {user.name}</h1>
          <p>Manage your cars and list new ones here.</p>
        </div>

        <div className="dashboard-card">
          <h3>List a New Car</h3>
          {message && <p style={{ color: message.includes('success') ? 'green' : 'red', marginBottom: '15px' }}>{message}</p>}
          
          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="input-group">
                <label>Car Name & Model</label>
                <div className="input-with-icon">
                  <FontAwesomeIcon icon={faCar} className="icon" />
                  <input type="text" placeholder="e.g. Toyota Axio 2015" value={carName} onChange={(e) => setCarName(e.target.value)} required />
                </div>
              </div>
              
              <div className="input-group">
                <label>Price per Day (৳)</label>
                <div className="input-with-icon">
                  <FontAwesomeIcon icon={faMoneyBillWave} className="icon" />
                  <input type="number" placeholder="e.g. 3500" value={price} onChange={(e) => setPrice(e.target.value)} required />
                </div>
              </div>
            </div>

            <div className="form-row">
              <div className="input-group">
                <label>Contact Number</label>
                <div className="input-with-icon">
                  <FontAwesomeIcon icon={faPhone} className="icon" />
                  <input type="tel" placeholder="e.g. 017XXXXXXXX" value={contact} onChange={(e) => setContact(e.target.value)} required />
                </div>
              </div>

              <div className="input-group">
                <label>Pick-up Location</label>
                <div className="input-with-icon">
                  <FontAwesomeIcon icon={faMapMarkerAlt} className="icon" />
                  <input type="text" placeholder="e.g. Dhanmondi, Dhaka" value={location} onChange={(e) => setLocation(e.target.value)} required />
                </div>
              </div>
            </div>

            {/* File Input for Image */}
            <div className="input-group">
              <label>Upload Car Photo</label>
              <div className="input-with-icon">
                <FontAwesomeIcon icon={faImage} className="icon" />
                <input type="file" accept="image/*" onChange={(e) => setImage(e.target.files[0])} required style={{paddingTop: '10px'}} />
              </div>
            </div>

            <button type="submit" className="btn-primary w-100" style={{marginTop: '20px', padding: '15px', fontSize: '1.05rem'}}>
              <FontAwesomeIcon icon={faPlus} style={{marginRight: '8px'}} /> Submit Car for Review
            </button>
          </form>
        </div>

        {/* Display the owner's listed cars */}
        <div className="dashboard-header" style={{ marginTop: '40px' }}>
          <h2>My Listed Cars ({myCars.length})</h2>
        </div>
        
        <div className="car-grid">
          {myCars.map((car) => (
            <div className="car-card" key={car._id}>
              <img src={car.image} alt={car.carName} />
              <h3>{car.carName}</h3>
              <p className="car-type">📍 {car.location}</p>
              <p className="car-price">৳ {car.price} / day</p>
            </div>
          ))}
          {myCars.length === 0 && <p>You haven't listed any cars yet.</p>}
        </div>
      </div>
    </div>
  );
}