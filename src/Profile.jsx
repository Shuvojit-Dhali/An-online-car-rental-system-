import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUser, faEnvelope, faLock, faPhone, faArrowLeft, faCheckCircle } from '@fortawesome/free-solid-svg-icons';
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

  return (
    <div className="driveon-home" style={{ minHeight: '100vh', padding: '40px 20px', display: 'flex', justifyContent: 'center' }}>
      <div style={{ width: '100%', maxWidth: '600px' }}>
        
        <button onClick={() => navigate('/home')} className="btn-text" style={{ marginBottom: '20px', padding: 0 }}>
          <FontAwesomeIcon icon={faArrowLeft} /> Back to Home
        </button>

        <div style={{ background: '#fff', borderRadius: '24px', padding: '40px', boxShadow: '0 20px 40px rgba(0,0,0,0.05)', border: '1px solid #efedf3' }}>
          <div style={{ textAlign: 'center', marginBottom: '30px' }}>
            <div style={{ width: '80px', height: '80px', background: '#eeecff', color: '#5149c9', borderRadius: '50%', display: 'grid', placeItems: 'center', fontSize: '32px', fontWeight: '800', margin: '0 auto 15px' }}>
              {user.name.charAt(0).toUpperCase()}
            </div>
            <h2 style={{ fontSize: '24px', color: '#111', margin: 0 }}>My Profile</h2>
            <p style={{ color: '#666', margin: '5px 0 0 0', fontSize: '14px' }}>Manage your personal information</p>
          </div>

          {message && (
            <div style={{
              padding: '12px', borderRadius: '8px', marginBottom: '20px', fontSize: '13px', fontWeight: '600',
              background: messageType === 'success' ? '#e8f5e9' : '#ffebee',
              color: messageType === 'success' ? '#2e7d32' : '#c62828',
              display: 'flex', alignItems: 'center', gap: '8px'
            }}>
              {messageType === 'success' && <FontAwesomeIcon icon={faCheckCircle} />}
              {message}
            </div>
          )}

          <form onSubmit={handleUpdate}>
            
            <div className="input-group" style={{ marginBottom: '20px' }}>
              <label style={{ fontSize: '13px', fontWeight: '700', marginBottom: '8px', display: 'block', color: '#444' }}>Email Address (Cannot be changed)</label>
              <div style={{ background: '#f8fafc', borderRadius: '12px', padding: '14px 16px', display: 'flex', alignItems: 'center', gap: '10px', color: '#94a3b8', border: '1.5px solid #e2e8f0' }}>
                <FontAwesomeIcon icon={faEnvelope} />
                <span>{user.email}</span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
              <div className="input-group">
                <label style={{ fontSize: '13px', fontWeight: '700', marginBottom: '8px', display: 'block', color: '#444' }}>Full Name</label>
                <div className="input-with-icon">
                  <FontAwesomeIcon icon={faUser} className="icon" />
                  <input type="text" value={name} onChange={(e) => setName(e.target.value)} required />
                </div>
              </div>

              <div className="input-group">
                <label style={{ fontSize: '13px', fontWeight: '700', marginBottom: '8px', display: 'block', color: '#444' }}>Phone Number</label>
                <div className="input-with-icon">
                  <FontAwesomeIcon icon={faPhone} className="icon" />
                  <input type="tel" placeholder="e.g. 017XXXXXXXX" value={phone} onChange={(e) => setPhone(e.target.value)} />
                </div>
              </div>
            </div>

            <div className="input-group" style={{ marginBottom: '30px' }}>
              <label style={{ fontSize: '13px', fontWeight: '700', marginBottom: '8px', display: 'block', color: '#444' }}>New Password (Leave blank to keep current)</label>
              <div className="input-with-icon">
                <FontAwesomeIcon icon={faLock} className="icon" />
                <input type="password" placeholder="Enter new password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
              </div>
            </div>

            <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%', padding: '16px' }}>
              {loading ? 'Updating...' : 'Save Changes'}
            </button>
          </form>

        </div>
      </div>
    </div>
  );
}