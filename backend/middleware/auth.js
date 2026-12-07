const jwt = require('jsonwebtoken');
const User = require('../models/userModel');
require('dotenv').config(); // ideally loaded once at the top of server.js instead

module.exports = async (req, res, next) => {
  try {
    const header = req.headers.authorization || '';

    // Must be exactly "Bearer <token>" — with the space
    if (!header.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Not authorized, no token' });
    }
    const token = header.slice(7).trim();
    if (!token) {
      return res.status(401).json({ error: 'Not authorized, no token' });
    }

    if (!process.env.JWT_SECRET_KEY) {
      console.error('Auth misconfigured: JWT_SECRET_KEY is not set — check your .env');
      return res.status(500).json({ error: 'Server auth misconfigured' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);

    // Payload key must match what your login signs: jwt.sign({ id: user._id }, ...)
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({ error: 'User for this token no longer exists' });
    }

    req.user = user; // full mongoose doc → req.user.id keeps working in the trade routes
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Session expired — log in again' });
    }
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Invalid token' });
    }
    console.error('Auth middleware error:', error.message);
    return res.status(401).json({ error: 'Not authorized' });
  }
};