const express = require('express');
const router = express.Router();
const appointmentController = require('../controllers/appointmentController');
const { authenticate, authorize } = require('../../../middleware/authMiddleware');
const { body, param } = require('express-validator');
const { validateRequest } = require('../../../middleware/validationMiddleware');

router.post(
  '/',
  authenticate,
  authorize('admin', 'doctor', 'patient'),
  [
    body('patient').notEmpty().isMongoId(),
    body('doctor').notEmpty().isMongoId(),
    body('appointmentDate').notEmpty().isISO8601(),
    body('appointmentTime').notEmpty(),
    body('reason').notEmpty().trim(),
    body('duration').optional().isInt({ min: 15 }),
    validateRequest
  ],
  appointmentController.createAppointment
);

router.get(
  '/',
  authenticate,
  appointmentController.getAppointments
);

router.get(
  '/my-appointments',
  authenticate,
  authorize('doctor', 'patient'),
  appointmentController.getMyAppointments
);

router.get(
  '/upcoming',
  authenticate,
  authorize('admin', 'doctor'),
  appointmentController.getUpcomingAppointments
);

router.get(
  '/:id',
  authenticate,
  [
    param('id').isMongoId(),
    validateRequest
  ],
  appointmentController.getAppointmentById
);

router.put(
  '/:id',
  authenticate,
  authorize('admin', 'doctor'),
  [
    param('id').isMongoId(),
    body('appointmentDate').optional().isISO8601(),
    body('appointmentTime').optional(),
    body('duration').optional().isInt({ min: 15 }),
    validateRequest
  ],
  appointmentController.updateAppointment
);

router.patch(
  '/:id/status',
  authenticate,
  authorize('admin', 'doctor', 'patient'),
  [
    param('id').isMongoId(),
    body('status').notEmpty().isIn(['scheduled', 'confirmed', 'in-progress', 'completed', 'cancelled', 'no-show']),
    validateRequest
  ],
  appointmentController.updateAppointmentStatus
);

router.delete(
  '/:id',
  authenticate,
  authorize('admin'),
  [
    param('id').isMongoId(),
    validateRequest
  ],
  appointmentController.deleteAppointment
);

module.exports = router;
