import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import axios from 'axios';
import bcrypt from 'bcryptjs';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';

dotenv.config();
const app = express();

// CORS Setup
const allowedOrigins = ['http://localhost:5173', process.env.FRONTEND_URL];
app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));

app.use(express.json());

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ==========================================
// CLOUDINARY CONFIGURATION
// ==========================================
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Multer Setup (Temporary memory storage for Cloudinary)
const storage = multer.memoryStorage();
const upload = multer({ storage });

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB Connected Successfully!'))
  .catch((error) => console.error('MongoDB Connection Error:', error));

// ==========================================
// BREVO EMAIL HELPER
// ==========================================
async function sendEmail(to, subject, html) {
  const BREVO_API_KEY = process.env.BREVO_API_KEY;
  const SENDER_EMAIL = process.env.EMAIL_USER; 

  if (!BREVO_API_KEY || !SENDER_EMAIL) {
    console.log(`[EMAIL SIMULATION] To: ${to} | Subject: ${subject}`);
    return false;
  }

  try {
    await axios.post('https://api.brevo.com/v3/smtp/email', {
      sender: { name: "DriveOn", email: SENDER_EMAIL },
      to: [{ email: to }],
      subject: subject,
      htmlContent: html
    }, {
      headers: { 'api-key': BREVO_API_KEY, 'Content-Type': 'application/json' }
    });
    return true;
  } catch (error) {
    console.error('Brevo Email error:', error.response ? error.response.data : error.message);
    return false;
  }
}

function emailLayout(title, message, details = '') {
  return `
    <div style="background:#f4f3f8;padding:35px 12px;font-family:Arial,sans-serif;">
      <div style="max-width:600px;margin:auto;background:#ffffff;border-radius:14px;overflow:hidden;">
        <div style="background:#5149c9;padding:25px;text-align:center;">
          <h1 style="color:#ffffff;margin:0;font-size:28px;">DriveOn</h1>
          <p style="color:#e8e6ff;margin:8px 0 0;">Your journey starts here</p>
        </div>
        <div style="padding:30px;color:#292833;">
          <h2 style="margin-top:0;">${title}</h2>
          <p style="font-size:15px;line-height:1.7;">${message}</p>
          ${details}
          <p style="margin-top:30px;font-size:14px;color:#777;">Thank you for choosing DriveOn.</p>
          <p style="font-weight:bold;color:#5149c9;">The DriveOn Team</p>
        </div>
      </div>
    </div>
  `;
}

// ==========================================
// SCHEMAS
// ==========================================
const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  phone: { type: String, default: '' },
  role: { type: String, enum: ['renter', 'owner'], default: 'renter' }
});
const User = mongoose.model('User', UserSchema);

const CarSchema = new mongoose.Schema({
  ownerEmail: { type: String, required: true },
  carName: { type: String, required: true },
  price: { type: Number, required: true },
  contact: { type: String, required: true },
  location: { type: String, required: true },
  image: { type: String, required: true }
});
const Car = mongoose.model('Car', CarSchema);

const BookingSchema = new mongoose.Schema({
  carId: { type: mongoose.Schema.Types.ObjectId, ref: 'Car', required: true },
  ownerEmail: { type: String, required: true },
  carName: { type: String, required: true },
  pricePerDay: { type: Number, required: true },
  renterName: { type: String, required: true },
  renterEmail: { type: String, required: true },
  renterPhone: { type: String, required: true },
  licenseNumber: { type: String, required: true },
  pickUpDate: { type: String, required: true },
  returnDate: { type: String, required: true },
  totalPrice: { type: Number, required: true },
  status: { type: String, enum: ['Pending', 'Confirmed', 'Rejected'], default: 'Pending' }
});
const Booking = mongoose.model('Booking', BookingSchema);

// ==========================================
// ROUTES
// ==========================================

app.post('/api/signup', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(409).json({ message: 'Email already exists!' });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const newUser = new User({ name, email, password: hashedPassword, role });
    await newUser.save();
    res.status(201).json({ message: 'Account created successfully!' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/login', async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (!user) return res.status(400).json({ message: 'User not found!' });

    const isMatch = await bcrypt.compare(req.body.password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials!' });

    res.json({ message: 'Login successful!', user: { name: user.name, email: user.email, role: user.role, phone: user.phone } });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

app.put('/api/profile', async (req, res) => {
  try {
    const { email, name, phone, newPassword } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: 'User not found.' });

    user.name = name;
    user.phone = phone;

    if (newPassword && newPassword.trim() !== '') {
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(newPassword, salt);
    }

    await user.save();
    res.status(200).json({ message: 'Profile updated successfully!', user: { name: user.name, email: user.email, role: user.role, phone: user.phone } });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// UPLOAD TO CLOUDINARY
app.post('/api/cars', upload.single('image'), async (req, res) => {
  try {
    const { ownerEmail, carName, price, contact, location } = req.body;
    
    // Upload image to Cloudinary
    const result = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        { folder: 'driveon_cars' },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );
      uploadStream.end(req.file.buffer);
    });

    const newCar = new Car({
      ownerEmail, carName, price: Number(price), contact, location,
      image: result.secure_url // Save the Cloudinary URL
    });
    
    await newCar.save();
    res.status(201).json({ message: 'Car listed successfully!' });
  } catch (error) {
    console.error("Error listing car:", error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.get('/api/all-cars', async (req, res) => {
  try {
    const cars = await Car.find().sort({ _id: -1 });
    res.status(200).json(cars);
  } catch (error) {
    res.status(500).json({ message: 'Could not load cars.' });
  }
});

app.get('/api/cars/:ownerEmail', async (req, res) => {
  try {
    const cars = await Car.find({ ownerEmail: req.params.ownerEmail.toLowerCase() });
    res.status(200).json(cars);
  } catch (error) {
    res.status(500).json({ message: 'Could not load cars.' });
  }
});

app.delete('/api/cars/:id', async (req, res) => {
  try {
    const car = await Car.findByIdAndDelete(req.params.id);
    if (!car) return res.status(404).json({ message: 'Car not found.' });
    res.status(200).json({ message: 'Car deleted successfully!' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/bookings', async (req, res) => {
  try {
    const { carId, renterEmail, renterPhone, licenseNumber, pickUpDate, returnDate } = req.body;
    
    const renter = await User.findOne({ email: renterEmail });
    if (!renter) return res.status(403).json({ message: 'User account required.' });

    const car = await Car.findById(carId);
    if (!car) return res.status(404).json({ message: 'Car not found.' });

    if (car.ownerEmail === renter.email) {
      return res.status(400).json({ message: 'You cannot book your own car.' });
    }

    const overlappingBooking = await Booking.findOne({
      carId,
      status: { $in: ['Pending', 'Confirmed'] },
      $or: [{ pickUpDate: { $lte: returnDate }, returnDate: { $gte: pickUpDate } }]
    });

    if (overlappingBooking) {
      return res.status(400).json({ message: 'This car is already booked or requested for the selected dates. Please choose different dates.' });
    }

    const start = new Date(pickUpDate);
    const end = new Date(returnDate);
    const days = Math.ceil((end - start) / 86400000);
    const totalPrice = days * car.price;

    const booking = await Booking.create({
      carId, ownerEmail: car.ownerEmail, carName: car.carName, pricePerDay: car.price,
      renterName: renter.name, renterEmail: renter.email, renterPhone, licenseNumber,
      pickUpDate, returnDate, totalPrice
    });

    const details = `
      <div style="background:#f5f4fa;padding:18px;border-radius:10px;margin-top:20px;">
        <p><strong>Car:</strong> ${car.carName}</p>
        <p><strong>Pickup Location:</strong> ${car.location}</p>
        <p><strong>Renter:</strong> ${renter.name} (${renterPhone})</p>
        <p><strong>Dates:</strong> ${pickUpDate} to ${returnDate}</p>
        <p><strong>Total:</strong> ৳${totalPrice}</p>
      </div>
    `;
    
    await sendEmail(car.ownerEmail, 'New Booking Request - DriveOn', emailLayout('You have a new booking request', `${renter.name} wants to book your car.`, details));
    await sendEmail(renter.email, 'You have booked a car! - DriveOn', emailLayout('Booking Request Submitted', `You have booked ${car.carName}. The owner will review it soon.`, details));

    res.status(201).json({ message: 'Booking request sent successfully!' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

app.get('/api/bookings/owner/:email', async (req, res) => {
  try {
    const bookings = await Booking.find({ ownerEmail: req.params.email }).sort({ _id: -1 });
    res.status(200).json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Could not load bookings.' });
  }
});

app.get('/api/bookings/renter/:email', async (req, res) => {
  try {
    const bookings = await Booking.find({ renterEmail: req.params.email }).sort({ _id: -1 });
    res.status(200).json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Could not load bookings.' });
  }
});

app.patch('/api/bookings/:id/confirm', async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found.' });

    const overlappingBooking = await Booking.findOne({
      carId: booking.carId,
      status: 'Confirmed',
      _id: { $ne: booking._id },
      $or: [{ pickUpDate: { $lte: booking.returnDate }, returnDate: { $gte: booking.pickUpDate } }]
    });

    if (overlappingBooking) {
      return res.status(400).json({ message: 'Cannot confirm. Another booking is already confirmed for these dates.' });
    }

    booking.status = 'Confirmed';
    await booking.save();

    const details = `
      <div style="background:#f5f4fa;padding:18px;border-radius:10px;margin-top:20px;">
        <p><strong>Car:</strong> ${booking.carName}</p>
        <p><strong>Dates:</strong> ${booking.pickUpDate} to ${booking.returnDate}</p>
        <p><strong>Total:</strong> ৳${booking.totalPrice}</p>
      </div>
    `;
    
    await sendEmail(booking.renterEmail, 'Your Booking is Confirmed! - DriveOn', emailLayout('You have booked a car!', `Great news! Your booking for ${booking.carName} is confirmed.`, details));
    await sendEmail(booking.ownerEmail, 'Booking Confirmed by You - DriveOn', emailLayout('Someone confirmed a booking', `You have confirmed the booking for ${booking.carName} by ${booking.renterName}.`, details));

    res.status(200).json({ message: 'Booking confirmed successfully!' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

app.patch('/api/bookings/:id/reject', async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found.' });

    booking.status = 'Rejected';
    await booking.save();

    await sendEmail(booking.renterEmail, 'Booking Update - DriveOn', emailLayout('Booking Not Accepted', `Unfortunately, the owner could not accept your request for ${booking.carName}.`, ''));

    res.status(200).json({ message: 'Booking rejected.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));