// Use after protect: restrictTo('admin') lets only admins through
const restrictTo = (...roles) => (req, res, next) => {
  // The role in the token AND the role in the database must both be allowed
  const allowed =
    req.user &&
    roles.includes(req.user.role) &&
    roles.includes(req.tokenRole);

  if (!allowed) {
    return res.status(403).json({
      success: false,
      message: 'Access denied: you do not have permission to do this',
    });
  }

  next();
};

module.exports = { restrictTo };