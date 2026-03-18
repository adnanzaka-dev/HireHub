const User = require('../models/User');

const protect = async (req, res, next) => {
  try {

    const userEmail = req.headers['user-email'];

    if (!userEmail) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized. Please log in first.'
      });
    }

    const user = await User.findOne({ email: userEmail });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found. Please register.'
      });
    }

    req.user = user;
    next();

  } catch (error) {
    res.status(500).json({ success: false, message: 'Auth error' });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Only ${roles.join(', ')} allowed.`
      });
    }
    next();
  };
};

module.exports = { protect, authorize };
