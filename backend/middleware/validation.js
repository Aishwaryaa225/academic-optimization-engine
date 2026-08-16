const { body, validationResult } = require('express-validator');

// Validation middleware factory
const validate = (validations) => {
  return async (req, res, next) => {
    await Promise.all(validations.map(v => v.run(req)));

    const errors = validationResult(req);
    if (errors.isEmpty()) return next();

    // express-validator v7 uses error.path (not error.param)
    const errorMessages = errors.array().map(error => ({
      field: error.path || error.param || 'unknown',
      message: error.msg,
      value: error.value
    }));

    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errorMessages
    });
  };
};

// User validation — supports all roles including parent
const userValidation = [
  body('name')
    .trim().notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 50 }).withMessage('Name must be 2–50 characters'),

  body('email')
    .isEmail().withMessage('Please provide a valid email')
    .normalizeEmail(),

  body('password')
    .if(body('password').exists())
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),

  body('role')
    .optional()
    .isIn(['student', 'faculty', 'admin', 'parent'])
    .withMessage('Role must be student, faculty, admin, or parent')
];

// Course validation — SQLite-compatible (no MongoId)
const courseValidation = [
  body('name')
    .trim().notEmpty().withMessage('Course name is required')
    .isLength({ min: 2, max: 100 }).withMessage('Course name must be 2–100 characters'),

  body('code')
    .trim().notEmpty().withMessage('Course code is required')
    .isLength({ min: 2, max: 15 }).withMessage('Course code must be 2–15 characters'),

  body('credits')
    .optional()
    .isInt({ min: 1, max: 6 }).withMessage('Credits must be 1–6')
];

// Attendance validation — uses integer IDs (SQLite), not MongoIds
const attendanceValidation = [
  body('courseId')
    .notEmpty().withMessage('Course ID is required')
    .isInt({ min: 1 }).withMessage('Course ID must be a positive integer'),

  body('date')
    .notEmpty().withMessage('Date is required')
    .isISO8601().withMessage('Date must be a valid ISO date (YYYY-MM-DD)'),

  body('records')
    .isArray({ min: 1 }).withMessage('Records must be a non-empty array')
];

// Room validation
const roomValidation = [
  body('name')
    .trim().notEmpty().withMessage('Room name is required')
    .isLength({ min: 2, max: 50 }).withMessage('Room name must be 2–50 characters'),

  body('building')
    .trim().notEmpty().withMessage('Building is required'),

  body('capacity')
    .isInt({ min: 1, max: 1000 }).withMessage('Capacity must be 1–1000')
];

module.exports = {
  validate,
  userValidation,
  courseValidation,
  attendanceValidation,
  roomValidation
};
