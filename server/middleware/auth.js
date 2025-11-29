require('dotenv').config();
const jwt = require('jsonwebtoken');
const User = require('../models/user');

const auth = async (req, res, next) => {
  const authHeader = req.headers.authorization || req.headers.Authorization;
  let token = null;

  if (authHeader && typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  } else if (req.cookies && (req.cookies.token || req.cookies.jwt)) {
    token = req.cookies.token || req.cookies.jwt;
  }

  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // fetch real user to attach correct _id for MongoDB aggregation
    const user = await User.findById(decoded.id || decoded.userId || decoded.sub).select('-password');
    if (!user) return res.status(401).json({ message: 'User not found' });

    req.user = user; // <-- fully attach user document, not only {id}
    next();
  } catch (err) {
    console.error('AUTH ERROR:', err.message);
    return res.status(401).json({ message: 'Token invalid or expired' });
  }
};

module.exports = auth;
