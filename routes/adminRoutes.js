const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { restrictTo } = require('../middleware/roleMiddleware');
const {
  listUsers,
  getUser,
  blockUser,
  unblockUser,
  promoteUser,
  demoteUser,
} = require('../controllers/adminController');

// Every route in this file needs a valid token AND the admin role
router.use(protect, restrictTo('admin'));

router.get('/ping', (req, res) => {
  res.status(200).json({
    success: true,
    message: `Welcome, admin ${req.user.username}`,
  });
});

router.get('/users', listUsers);
router.get('/users/:id', getUser);
router.patch('/users/:id/block', blockUser);
router.patch('/users/:id/unblock', unblockUser);
router.patch('/users/:id/promote', promoteUser);
router.patch('/users/:id/demote', demoteUser);

module.exports = router;