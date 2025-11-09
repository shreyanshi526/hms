const express = require('express');
const router = express.Router();
const patientController = require('../controllers/patientController');
const { authenticate, authorize } = require('../../../middleware/authMiddleware');
const { body, param } = require('express-validator');
const { validateRequest } = require('../../../middleware/validationMiddleware');

router.post(
  '/medical-summaries',
  authenticate,
  authorize('admin', 'doctor'),
  [
    body('patient').notEmpty().isMongoId(),
    body('chiefComplaint').notEmpty().trim(),
    body('visitDate').optional().isISO8601(),
    validateRequest
  ],
  patientController.createMedicalSummary
);

router.get(
  '/medical-summaries/my-history',
  authenticate,
  authorize('patient'),
  patientController.getMyMedicalHistory
);

router.get(
  '/medical-summaries/doctor-summaries',
  authenticate,
  authorize('doctor'),
  patientController.getDoctorMedicalSummaries
);

router.get(
  '/medical-summaries/search',
  authenticate,
  authorize('admin', 'doctor'),
  patientController.searchMedicalSummaries
);

router.get(
  '/medical-summaries/:id',
  authenticate,
  [
    param('id').isMongoId(),
    validateRequest
  ],
  patientController.getMedicalSummaryById
);

router.get(
  '/:patientId/medical-history',
  authenticate,
  authorize('admin', 'doctor', 'patient'),
  [
    param('patientId').isMongoId(),
    validateRequest
  ],
  patientController.getPatientMedicalHistory
);

router.get(
  '/:patientId/allergies',
  authenticate,
  authorize('admin', 'doctor', 'patient'),
  [
    param('patientId').isMongoId(),
    validateRequest
  ],
  patientController.getPatientAllergies
);

router.get(
  '/:patientId/prescriptions',
  authenticate,
  authorize('admin', 'doctor', 'patient'),
  [
    param('patientId').isMongoId(),
    validateRequest
  ],
  patientController.getPatientPrescriptionHistory
);

router.put(
  '/medical-summaries/:id',
  authenticate,
  authorize('admin', 'doctor'),
  [
    param('id').isMongoId(),
    validateRequest
  ],
  patientController.updateMedicalSummary
);

router.delete(
  '/medical-summaries/:id',
  authenticate,
  authorize('admin'),
  [
    param('id').isMongoId(),
    validateRequest
  ],
  patientController.deleteMedicalSummary
);

module.exports = router;
