const jwt = require('jsonwebtoken');

let User = null;
try {
  User = require('../models/UserSQLite');
} catch (e) {
  // sqlite3 not installed — will use fallback
}

const JWT_SECRET = process.env.JWT_SECRET || 'your_super_secret_jwt_key_change_this_in_production';

const findById = async (id) => {
  if (User) {
    try {
      const user = await User.findById(id);
      if (user) return user;
    } catch (e) {
      // fall through to DB retry — don't use hardcoded fallback for real users
    }
  }
  return null;
};

// Protect routes — must be logged in
exports.protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ success: false, error: 'Not authorized — no token' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await findById(decoded.id);
    if (!user) {
      return res.status(401).json({ success: false, error: 'User not found — please log in again' });
    }
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, error: 'Not authorized — invalid token' });
  }
};

// Restrict to specific roles
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: `Role '${req.user.role}' is not allowed to access this route`,
      });
    }
    next();
  };
};
