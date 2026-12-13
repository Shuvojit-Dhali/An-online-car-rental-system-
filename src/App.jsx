import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Landing from './Landing';
import Home from './Home';
import Login from './Login';
import Signup from './Signup';
import OwnerDashboard from './OwnerDashboard';
import BookingPage from './BookingPage';
import Profile from './Profile'; // Import Profile
import './App.css';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/home" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/owner-dashboard" element={<OwnerDashboard />} />
        <Route path="/book/:carId" element={<BookingPage />} />
        <Route path="/profile" element={<Profile />} /> {/* New Route */}
      </Routes>
    </Router>
  );
}

export default App;