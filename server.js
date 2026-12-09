import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import axios from 'axios';
import bcrypt from 'bcryptjs';

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Multer Setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, 'uploads')),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

// Database Connection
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
        <div style="background:#3b49df;padding:25px;text-align:center;">
          <h1 style="color:#ffffff;margin:0;font-size:28px;">DriveOn</h1>
          <p style="color:#e8e6ff;margin:8px 0 0;">Your journey starts here</p>
        </div>
        <div style="padding:30px;color:#292833;">
          <h2 style="margin-top:0;">${title}</h2>
          <p style="font-size:15px;line-height:1.7;">${message}</p>
          ${details}
          <p style="margin-top:30px;font-size:14px;color:#777;">Thank you for choosing DriveOn.</p>
          <p style="font-weight:bold;color:#3b49df;">The DriveOn Team</p>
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

// --- ROUTES ---

// 1. Signup
app.post('/api/signup', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(409).json({ message: 'Email already exists!' });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new User({ name, email, password: hashedPassword, role });
    await newUser.save();

    const html = emailLayout(
      `Welcome to DriveOn, ${newUser.name}!`,
      `Your ${role} account has been created successfully. You can now log in and start using DriveOn.`
    );
    await sendEmail(newUser.email, 'Welcome to DriveOn!', html);

    res.status(201).json({ message: 'Account created successfully!' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// 2. Login
app.post('/api/login', async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (!user) return res.status(400).json({ message: 'Invalid email or password!' });

    const isMatch = await bcrypt.compare(req.body.password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid email or password!' });

    res.json({ message: 'Login successful!', user: { name: user.name, email: user.email, role: user.role } });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// 3. Add Car
app.post('/api/cars', upload.single('image'), async (req, res) => {
  try {
    const { ownerEmail, carName, price, contact, location } = req.body;
    const newCar = new Car({
      ownerEmail, carName, price: Number(price), contact, location,
      image: `/uploads/${req.file.filename}`
    });
    await newCar.save();
    res.status(201).json({ message: 'Car listed successfully!' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// 4. Get All Cars
app.get('/api/all-cars', async (req, res) => {
  try {
    const cars = await Car.find().sort({ _id: -1 });
    res.status(200).json(cars);
  } catch (error) {
    res.status(500).json({ message: 'Could not load cars.' });
  }
});

// 5. Get Owner Cars
app.get('/api/cars/:ownerEmail', async (req, res) => {
  try {
    const cars = await Car.find({ ownerEmail: req.params.ownerEmail.toLowerCase() });
    res.status(200).json(cars);
  } catch (error) {
    res.status(500).json({ message: 'Could not load cars.' });
  }
});

// 6. Create Booking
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
      status: 'Confirmed',
      $or: [
        { pickUpDate: { $lte: returnDate }, returnDate: { $gte: pickUpDate } }
      ]
    });

    if (overlappingBooking) {
      return res.status(400).json({ 
        message: 'This car is already booked and confirmed for the selected dates. Please choose different dates.' 
      });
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
        <p><strong>Renter:</strong> ${renter.name} (${renterPhone})</p>
        <p><strong>Dates:</strong> ${pickUpDate} to ${returnDate}</p>
        <p><strong>Total:</strong> ৳${totalPrice}</p>
      </div>
    `;
    await sendEmail(car.ownerEmail, 'New Booking Request - DriveOn', emailLayout('You have a new booking request', `${renter.name} wants to book your car.`, details));
    await sendEmail(renter.email, 'Booking Request Sent - DriveOn', emailLayout('Booking request received', `Your request for ${car.carName} has been submitted. The owner will review it soon.`, details));

    res.status(201).json({ message: 'Booking request sent successfully!' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// 7. Get Owner Bookings
app.get('/api/bookings/owner/:email', async (req, res) => {
  try {
    const bookings = await Booking.find({ ownerEmail: req.params.email }).sort({ _id: -1 });
    res.status(200).json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Could not load bookings.' });
  }
});

// 8. Confirm Booking
app.patch('/api/bookings/:id/confirm', async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found.' });

    const overlappingBooking = await Booking.findOne({
      carId: booking.carId,
      status: 'Confirmed',
      _id: { $ne: booking._id },
      $or: [
        { pickUpDate: { $lte: booking.returnDate }, returnDate: { $gte: booking.pickUpDate } }
      ]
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
    
    await sendEmail(booking.renterEmail, 'Your Booking is Confirmed! - DriveOn', emailLayout('Booking Confirmed!', `Great news! The owner has confirmed your booking for ${booking.carName}.`, details));

    res.status(200).json({ message: 'Booking confirmed successfully!' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// 9. Reject Booking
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

// 10. Get Renter Bookings (NEW)
app.get('/api/bookings/renter/:email', async (req, res) => {
  try {
    const bookings = await Booking.find({ renterEmail: req.params.email }).sort({ _id: -1 });
    res.status(200).json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Could not load bookings.' });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));