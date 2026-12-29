const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');

// Members-only route: any logged-in user
router.get('/profile', protect, (req, res) => {
  res.status(200).json({
    success: true,
    user: {
      id: req.user._id,
      username: req.user.username,
      email: req.user.email,
      role: req.user.role,
      createdAt: req.user.createdAt,
    },
  });
});

module.exports = router;