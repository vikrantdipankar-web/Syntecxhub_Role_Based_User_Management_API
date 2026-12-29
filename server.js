require('dotenv').config();
const express = require('express');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const adminRoutes = require('./routes/adminRoutes');
const errorHandler = require('./middleware/errorHandler');

connectDB();

const app = express();

// Lets Express read JSON sent in request bodies
app.use(express.json());

// Health-check route
app.get('/', (req, res) => {
  res.json({ message: 'Syntecxhub Role-Based User Management API is running' });
});

// Public routes: /api/auth/signup and /api/auth/login
app.use('/api/auth', authRoutes);

// Logged-in users: /api/users/profile
app.use('/api/users', userRoutes);

// Admin only: /api/admin/...
app.use('/api/admin', adminRoutes);

// Unknown URLs
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

// Error handler (must come last)
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});