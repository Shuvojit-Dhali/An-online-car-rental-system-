import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUser, faEnvelope, faLock, faPhone, faArrowLeft, faCheckCircle, faCamera } from '@fortawesome/free-solid-svg-icons';
import './Home.css';
import { API_URL } from './api';

export default function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [newPassword, setNewPassword] = useState('');
  
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let loggedInUser = null;
    try { loggedInUser = JSON.parse(localStorage.getItem('user')); } catch { loggedInUser = null; }

    if (!loggedInUser) { navigate('/login'); return; }
    setUser(loggedInUser);
    setName(loggedInUser.name || '');
    setPhone(loggedInUser.phone || '');
  }, [navigate]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setMessage(''); setMessageType('');
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/profile`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: user.email, name, phone, newPassword })
      });

      const data = await response.json();

      if (response.ok) {
        setMessage('Profile updated successfully!');
        setMessageType('success');
        setNewPassword('');
        localStorage.setItem('user', JSON.stringify(data.user));
        setUser(data.user);
      } else {
        setMessage(data.message || 'Failed to update profile.');
        setMessageType('error');
      }
    } catch (error) {
      setMessage('Could not connect to the server.');
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  // Aesthetic Styles
  const labelStyle = {
    display: 'block',
    marginBottom: '8px',
    fontSize: '13px',
    fontWeight: '700',
    color: '#475569',
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
  };

  const inputStyle = {
    width: '100%',
    padding: '16px 16px 16px 48px',
    border: '1px solid #e2e8f0',
    borderRadius: '12px',
    background: '#f8fafc',
    fontSize: '15px',
    color: '#0f172a',
    outline: 'none',
    transition: 'all 0.2s ease',
  };

  const iconStyle = {
    position: 'absolute',
    left: '16px',
    color: '#94a3b8',
    fontSize: '18px'
  };

  return (
    <div className="driveon-home" style={{ minHeight: '100vh', padding: '40px 20px', display: 'flex', justifyContent: 'center', background: '#f8f9fc' }}>
      <div style={{ width: '100%', maxWidth: '600px' }}>
        
        <button onClick={() => navigate('/home')} className="btn-text" style={{ marginBottom: '20px', padding: 0, display: 'flex', alignItems: 'center', gap: '8px', color: '#5149c9', fontWeight: '600' }}>
          <FontAwesomeIcon icon={faArrowLeft} /> Back to Home
        </button>

        <div style={{ background: '#fff', borderRadius: '24px', overflow: 'hidden', boxShadow: '0 20px 40px rgba(0,0,0,0.06)', border: '1px solid #efedf3' }}>
          
          {/* Aesthetic Cover Banner */}
          <div style={{ height: '140px', background: 'linear-gradient(135deg, #5149c9, #8b85ff)', position: 'relative' }}>
             <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.1, backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
          </div>

          <div style={{ padding: '0 40px 40px', position: 'relative' }}>
            
            {/* Avatar */}
            <div style={{ width: '100px', height: '100px', background: '#eeecff', color: '#5149c9', borderRadius: '50%', display: 'grid', placeItems: 'center', fontSize: '40px', fontWeight: '800', margin: '-50px auto 15px', border: '5px solid #fff', position: 'relative', zIndex: 2, boxShadow: '0 10px 20px rgba(0,0,0,0.05)' }}>
              {user.name.charAt(0).toUpperCase()}
            </div>

            <div style={{ textAlign: 'center', marginBottom: '35px' }}>
              <h2 style={{ fontSize: '26px', color: '#0f172a', margin: '0 0 5px 0', fontWeight: '800' }}>{user.name}</h2>
              <p style={{ color: '#64748b', margin: 0, fontSize: '14px', fontWeight: '500' }}>
                {user.role === 'owner' ? 'Car Owner' : 'Verified Renter'} • {user.email}
              </p>
            </div>

            {message && (
              <div style={{
                padding: '14px 16px', borderRadius: '12px', marginBottom: '25px', fontSize: '14px', fontWeight: '600',
                background: messageType === 'success' ? '#dcfce7' : '#fee2e2',
                color: messageType === 'success' ? '#166534' : '#991b1b',
                display: 'flex', alignItems: 'center', gap: '10px',
                border: `1px solid ${messageType === 'success' ? '#bbf7d0' : '#fecaca'}`
              }}>
                {messageType === 'success' && <FontAwesomeIcon icon={faCheckCircle} />}
                {message}
              </div>
            )}

            <form onSubmit={handleUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              
              {/* Full Width Layout */}
              <div>
                <label style={labelStyle}>Full Name</label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <FontAwesomeIcon icon={faUser} style={iconStyle} />
                  <input type="text" value={name} onChange={(e) => setName(e.target.value)} required style={inputStyle} />
                </div>
              </div>

              <div>
                <label style={labelStyle}>Phone Number</label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <FontAwesomeIcon icon={faPhone} style={iconStyle} />
                  <input type="tel" placeholder="e.g. 017XXXXXXXX" value={phone} onChange={(e) => setPhone(e.target.value)} style={inputStyle} />
                </div>
              </div>

              <div style={{ padding: '20px 0 0 0', borderTop: '1px solid #f1f5f9' }}>
                <label style={labelStyle}>Change Password</label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <FontAwesomeIcon icon={faLock} style={iconStyle} />
                  <input type="password" placeholder="Leave blank to keep current password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} style={inputStyle} />
                </div>
              </div>

              <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%', padding: '18px', fontSize: '16px', borderRadius: '12px', marginTop: '10px', fontWeight: '700' }}>
                {loading ? 'Saving Changes...' : 'Save Changes'}
              </button>

            </form>
          </div>
        </div>
      </div>
    </div>
  );
}