import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// --- File Upload Setup (Multer) ---
// This saves the uploaded image to the "uploads" folder
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname)); // Rename to avoid duplicates
  }
});
const upload = multer({ storage });

// --- Database Connection ---
const MONGO_URI = process.env.MONGO_URI;
mongoose.connect(MONGO_URI)
  .then(() => console.log('MongoDB Connected Successfully!'))
  .catch((err) => console.log('MongoDB Connection Error: ', err));

// --- Schemas ---
// 1. User Schema
const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['renter', 'owner'], default: 'renter' }
});
const User = mongoose.model('User', UserSchema);

// 2. Car Schema (New)
const CarSchema = new mongoose.Schema({
  ownerEmail: { type: String, required: true }, // Connects car to owner
  carName: { type: String, required: true },
  price: { type: Number, required: true },
  contact: { type: String, required: true },
  location: { type: String, required: true },
  image: { type: String, required: true } // Stores the file path
});
const Car = mongoose.model('Car', CarSchema);

// --- Auth Routes ---
app.post('/api/signup', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: "Email already exists!" });

    const newUser = new User({ name, email, password, role });
    await newUser.save();
    res.status(201).json({ message: "Account created successfully!" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
});


app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user || user.password !== password) {
      return res.status(400).json({
        message: "Invalid email or password!"
      });
    }

    res.status(200).json({
      message: "Login successful!",
      user: {
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    res.status(500).json({
      message: "Server error"
    });
  }
});


// --- Car Routes ---
// Add a new car (requires image upload)
app.post('/api/cars', upload.single('image'), async (req, res) => {
  try {
    const { ownerEmail, carName, price, contact, location } = req.body;
    const imagePath = req.file ? `/uploads/${req.file.filename}` : '';

    if (!imagePath) return res.status(400).json({ message: "Image is required" });

    const newCar = new Car({
      ownerEmail, carName, price, contact, location, image: imagePath
    });
    await newCar.save();
    res.status(201).json({ message: "Car listed successfully!" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
});
app.get('/api/cars', async (req, res) => {
  try {
    const cars = await Car.find();
    res.status(200).json(cars);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});
// Get all cars listed by a specific owner
app.get('/api/cars/:ownerEmail', async (req, res) => {
  try {
    const cars = await Car.find({ ownerEmail: req.params.ownerEmail });
    res.status(200).json(cars);
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Backend server running on port ${PORT}`));