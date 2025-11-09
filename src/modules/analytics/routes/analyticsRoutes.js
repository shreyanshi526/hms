const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const { authenticate, authorize } = require('../../../middleware/authMiddleware');

router.get(
  '/dashboard',
  authenticate,
  authorize('admin'),
  analyticsController.getDashboard
);

router.get(
  '/appointment-stats',
  authenticate,
  authorize('admin'),
  analyticsController.getAppointmentStats
);

router.get(
  '/appointments-by-date',
  authenticate,
  authorize('admin'),
  analyticsController.getAppointmentsByDate
);

router.get(
  '/doctor-performance',
  authenticate,
  authorize('admin'),
  analyticsController.getDoctorPerformance
);

router.get(
  '/patient-visit-patterns',
  authenticate,
  authorize('admin'),
  analyticsController.getPatientVisitPatterns
);

router.get(
  '/appointment-time-distribution',
  authenticate,
  authorize('admin'),
  analyticsController.getAppointmentTimeDistribution
);

router.get(
  '/common-diagnoses',
  authenticate,
  authorize('admin', 'doctor'),
  analyticsController.getMostCommonDiagnoses
);

router.get(
  '/system-overview',
  authenticate,
  authorize('admin'),
  analyticsController.getSystemOverview
);

module.exports = router;
