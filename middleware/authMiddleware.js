const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  try {
    const header = req.headers.authorization;

    // 1. Is there a token at all?
    if (!header || !header.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized, no token provided',
      });
    }

    const token = header.split(' ')[1];

    // 2. Is the token real and not expired? (throws an error if not)
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 3. Does the user still exist?
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User no longer exists',
      });
    }

    // 4. Has an admin blocked this user since the token was issued?
    if (user.isBlocked) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been blocked',
      });
    }

    // 5. Let the request through, and keep the role from the token too
    req.user = user;
    req.tokenRole = decoded.role;
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = { protect };