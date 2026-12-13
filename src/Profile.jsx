import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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
        setMessage('Profile updated successfully.');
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

  // Custom, clean styles
  const labelStyle = { display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: '600', color: '#334155' };
  const inputStyle = { width: '100%', padding: '12px 16px', border: '1px solid #cbd5e1', borderRadius: '8px', background: '#fff', fontSize: '15px', color: '#0f172a', outline: 'none' };

  return (
    <div style={{ minHeight: '100vh', background: '#f1f5f9', padding: '40px 20px', display: 'flex', justifyContent: 'center' }}>
      <div style={{ width: '100%', maxWidth: '680px' }}>
        
        <button onClick={() => navigate('/home')} style={{ background: 'none', border: 'none', color: '#64748b', fontSize: '14px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px' }}>
          <FontAwesomeIcon icon={faArrowLeft} /> Back to Home
        </button>

        <div style={{ background: '#fff', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
          
          <div style={{ padding: '32px 40px', borderBottom: '1px solid #e2e8f0' }}>
            <h1 style={{ margin: 0, fontSize: '22px', fontWeight: '700', color: '#0f172a', letterSpacing: '-0.5px' }}>Account Settings</h1>
            <p style={{ margin: '4px 0 0 0', color: '#64748b', fontSize: '14px' }}>Manage your personal information and security.</p>
          </div>

          <div style={{ padding: '40px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '40px' }}>
              <div style={{ width: '64px', height: '64px', background: '#e2e8f0', color: '#475569', borderRadius: '50%', display: 'grid', placeItems: 'center', fontSize: '24px', fontWeight: '600' }}>
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h2 style={{ margin: 0, fontSize: '18px', fontWeight: '600', color: '#0f172a' }}>{user.name}</h2>
                <span style={{ display: 'inline-block', marginTop: '4px', padding: '4px 10px', background: '#f1f5f9', color: '#475569', fontSize: '12px', fontWeight: '600', borderRadius: '20px', textTransform: 'capitalize' }}>
                  {user.role}
                </span>
              </div>
            </div>

            {message && (
              <div style={{ padding: '12px 16px', borderRadius: '8px', marginBottom: '24px', fontSize: '14px', fontWeight: '500', background: messageType === 'success' ? '#ecfdf5' : '#fef2f2', color: messageType === 'success' ? '#065f46' : '#991b1b', border: `1px solid ${messageType === 'success' ? '#a7f3d0' : '#fecaca'}` }}>
                {message}
              </div>
            )}

            <form onSubmit={handleUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                <div>
                  <label style={labelStyle}>Full Name</label>
                  <input type="text" value={name} onChange={(e) => setName(e.target.value)} required style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Phone Number</label>
                  <input type="tel" placeholder="01XXXXXXXXX" value={phone} onChange={(e) => setPhone(e.target.value)} style={inputStyle} />
                </div>
              </div>

              <div>
                <label style={labelStyle}>Email Address</label>
                <input type="email" value={user.email} disabled style={{ ...inputStyle, background: '#f8fafc', color: '#94a3b8', cursor: 'not-allowed' }} />
                <p style={{ margin: '6px 0 0 0', fontSize: '12px', color: '#94a3b8' }}>Email address cannot be changed.</p>
              </div>

              <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '24px', marginTop: '8px' }}>
                <label style={labelStyle}>New Password</label>
                <input type="password" placeholder="Leave blank to keep current password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} style={inputStyle} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '16px' }}>
                <button type="submit" disabled={loading} style={{ background: '#0f172a', color: '#fff', border: 'none', padding: '12px 24px', borderRadius: '8px', fontSize: '15px', fontWeight: '600', cursor: 'pointer' }}>
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>

            </form>
          </div>
        </div>
      </div>
    </div>
  );
}