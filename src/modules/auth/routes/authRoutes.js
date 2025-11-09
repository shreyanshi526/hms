const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticate, authorize } = require('../../../middleware/authMiddleware');
const { body } = require('express-validator');
const { validateRequest } = require('../../../middleware/validationMiddleware');

router.post(
  '/register',
  [
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 6 }),
    body('firstName').notEmpty().trim(),
    body('lastName').notEmpty().trim(),
    body('role').optional().isIn(['admin', 'doctor', 'patient']),
    validateRequest
  ],
  authController.register
);

router.post(
  '/login',
  [
    body('email').isEmail().normalizeEmail(),
    body('password').notEmpty(),
    validateRequest
  ],
  authController.login
);
router.post('/refresh', authController.refresh);
router.get('/profile', authenticate, authController.getProfile);

router.put(
  '/profile',
  authenticate,
  [
    body('firstName').optional().trim(),
    body('lastName').optional().trim(),
    body('phoneNumber').optional().trim(),
    validateRequest
  ],
  authController.updateProfile
);

router.get('/users', authenticate, authorize('admin'), authController.getAllUsers);

module.exports = router;
