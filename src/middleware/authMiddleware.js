const jwtUtils = require('../utils/jwtUtils');

const authenticate = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication token required'
      });
    }

    const decoded = jwtUtils.verifyToken(token);
    console.log('Authenticated user:', decoded);
    req.user = decoded;
    next();
  } catch (error) {
    if (error.statusCode === 426) {
      return res.status(426).json({
        success: false,
        message: 'Access token expired, please refresh your token'
      });
    }

    return res.status(401).json({
      success: false,
      message: 'Invalid token',
      error: error.message
    });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Insufficient permissions.'
      });
    }

    next();
  };
};

module.exports = { authenticate, authorize };
