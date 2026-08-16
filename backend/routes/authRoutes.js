const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { register, login, getMe, logout, changePassword } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

const JWT_SECRET = process.env.JWT_SECRET || 'your_super_secret_jwt_key_change_this_in_production';

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.post('/logout', protect, logout);
router.put('/change-password', protect, changePassword);

// Refresh token endpoint — verifies the existing token and issues a new one
router.post('/refresh', (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({ success: false, error: 'Refresh token is required' });
    }

    // Verify the refresh token (we use the same secret; in production use a separate refresh secret)
    const decoded = jwt.verify(refreshToken, JWT_SECRET);

    // Issue a fresh access token with the same user id
    const newToken = jwt.sign({ id: decoded.id }, JWT_SECRET);

    res.json({ success: true, token: newToken });
  } catch (error) {
    res.status(401).json({ success: false, error: 'Invalid or expired refresh token' });
  }
});

module.exports = router;
