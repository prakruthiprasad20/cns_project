require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const activeOtps = {};

app.use(express.json());
app.use(cors());

// 1. MongoDB connection (validate URI, connect, then start server)
const mongoUri = process.env.MONGO_URI;
if (!mongoUri) {
  console.error('MONGO_URI is not set in environment (.env missing or not loaded)');
  process.exit(1);
}

mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 10000 })
  .then(() => {
    console.log('MongoDB connected');
    // start server only after successful DB connection
    app.listen(3000, () => {
      console.log('Server running on port 3000');
    });
  })
  .catch(err => {
    console.error('MongoDB connection error:', err);
    // exit so the process manager (or dev) can see failure
    process.exit(1);
  });

// 2. User schema
const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  phone: String,
  passwordHash: String
}, { strict: true });

const User = mongoose.model("User", userSchema);

// 3. REGISTER route
app.post('/register', async (req, res) => {
  try {
    const { name, email, phone, passwordHash } = req.body;

    if (!name || !email || !phone || !passwordHash) {
      return res.json({ status: "error", msg: "Missing fields" });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.json({ status: "error", msg: "User already exists" });
    }

    const user = new User({ name, email, phone, passwordHash });
    await user.save();

    return res.json({ status: "ok" });
  } catch (err) {
    console.error(err);
    return res.json({ status: "error", msg: "Server error" });
  }
});

// 4. LOGIN route (only checks password hash)
app.post('/login', async (req, res) => {
    const { email, passwordHash } = req.body;

    const user = await User.findOne({ email });

    if(!user) return res.json({ status: "error", msg: "User not found" });

    if(user.passwordHash !== passwordHash)
        return res.json({ status: "error", msg: "Wrong password" });

    // generate OTP here
    const otp = String(Math.floor(100000 + Math.random() * 900000));

    // store temporarily in memory NOT DB
    activeOtps[email] = otp;

    // send OTP to frontend
    return res.json({ status: "ok", otp });
});


// Note: server is started after successful DB connection above
