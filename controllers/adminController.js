const User = require('../models/User');

const formatUser = (user) => ({
  id: user._id,
  username: user.username,
  email: user.email,
  role: user.role,
  isBlocked: user.isBlocked,
  createdAt: user.createdAt,
});

// @desc    List users (filters: role, blocked; pagination: page, limit)
// @route   GET /api/admin/users
const listUsers = async (req, res, next) => {
  try {
    const { role, blocked } = req.query;
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);
    const filter = {};

    if (role !== undefined) {
      if (!['user', 'admin'].includes(role)) {
        return res.status(400).json({
          success: false,
          message: 'role must be user or admin',
        });
      }
      filter.role = role;
    }

    if (blocked !== undefined) {
      if (!['true', 'false'].includes(blocked)) {
        return res.status(400).json({
          success: false,
          message: 'blocked must be true or false',
        });
      }
      filter.isBlocked = blocked === 'true';
    }

    const [users, totalItems] = await Promise.all([
      User.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      User.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      pagination: {
        totalItems,
        totalPages: Math.ceil(totalItems / limit) || 1,
        currentPage: page,
        limit,
      },
      data: users.map(formatUser),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get one user
// @route   GET /api/admin/users/:id
const getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.status(200).json({ success: true, data: formatUser(user) });
  } catch (error) {
    next(error);
  }
};

// Builds the block / unblock handlers
const setBlocked = (blocked) => async (req, res, next) => {
  try {
    if (blocked && req.params.id === String(req.user._id)) {
      return res.status(400).json({
        success: false,
        message: 'You cannot block yourself',
      });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isBlocked: blocked },
      { returnDocument: 'after' }
    );

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.status(200).json({
      success: true,
      message: blocked ? 'User blocked' : 'User unblocked',
      data: formatUser(user),
    });
  } catch (error) {
    next(error);
  }
};

// Builds the promote / demote handlers
const setRole = (role) => async (req, res, next) => {
  try {
    if (role === 'user' && req.params.id === String(req.user._id)) {
      return res.status(400).json({
        success: false,
        message: 'You cannot demote yourself',
      });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { returnDocument: 'after' }
    );

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.status(200).json({
      success: true,
      message: role === 'admin' ? 'User promoted to admin' : 'User demoted to user',
      data: formatUser(user),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  listUsers,
  getUser,
  blockUser: setBlocked(true),
  unblockUser: setBlocked(false),
  promoteUser: setRole('admin'),
  demoteUser: setRole('user'),
};