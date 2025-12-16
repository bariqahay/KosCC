const jwt = require('jsonwebtoken');
require('dotenv').config();

const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'No token provided'
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token'
    });
  }
};

const verifyAdmin = (req, res, next) => {
  verifyToken(req, res, () => {
    if (req.user.role === 'admin') {
      next();
    } else {
      return res.status(403).json({
        success: false,
        message: 'Admin access required'
      });
    }
  });
};

const verifyTenant = (req, res, next) => {
  verifyToken(req, res, () => {
    if (req.user.role === 'tenant') {
      next();
    } else {
      return res.status(403).json({
        success: false,
        message: 'Tenant access required'
      });
    }
  });
};

module.exports = { verifyToken, verifyAdmin, verifyTenant };
