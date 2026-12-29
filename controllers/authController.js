const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Creates a signed token that carries the user's ID and role
const generateToken = (user) => {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1h',
  });
};

const publicUser = (user) => ({
  id: user._id,
  username: user.username,
  email: user.email,
  role: user.role,
});

// @desc    Register a new user (always gets the "user" role)
// @route   POST /api/auth/signup
const signup = async (req, res, next) => {
  try {
    const { username, email, password } = req.body || {};

    // Only these three fields are read. A "role" sent by the client is ignored.
    const user = await User.create({ username, email, password });

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token: generateToken(user),
      user: publicUser(user),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Log in an existing user
// @route   POST /api/auth/login
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password',
      });
    }

    const user = await User.findOne({
      email: String(email).trim().toLowerCase(),
    }).select('+password');

    const passwordMatches = user && (await user.comparePassword(password));

    // Same message for "no such user" and "wrong password"
    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    // Checked after the password, so strangers can't probe for blocked accounts
    if (user.isBlocked) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been blocked',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token: generateToken(user),
      user: publicUser(user),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { signup, login };