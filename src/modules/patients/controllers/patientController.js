const patientRepository = require('../repositories/patientRepository');

class PatientController {
  async createMedicalSummary(req, res) {
    try {
      const summaryData = {
        ...req.body,
        doctor: req.user.id,
        visitDate: req.body.visitDate || new Date()
      };

      const summary = await patientRepository.createMedicalSummary(summaryData);
      const populatedSummary = await patientRepository.findMedicalSummaryById(summary._id);

      res.status(201).json({
        success: true,
        message: 'Medical summary created successfully',
        data: { summary: populatedSummary }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error creating medical summary',
        error: error.message
      });
    }
  }

  async getMedicalSummaryById(req, res) {
    try {
      const { id } = req.params;
      const summary = await patientRepository.findMedicalSummaryById(id);

      if (!summary) {
        return res.status(404).json({
          success: false,
          message: 'Medical summary not found'
        });
      }

      if (
        req.user.role === 'patient' && summary.patient._id.toString() !== req.user.id ||
        req.user.role === 'doctor' && summary.doctor._id.toString() !== req.user.id
      ) {
        return res.status(403).json({
          success: false,
          message: 'Access denied'
        });
      }

      res.status(200).json({
        success: true,
        data: { summary }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error fetching medical summary',
        error: error.message
      });
    }
  }

  async getPatientMedicalHistory(req, res) {
    try {
      const { patientId } = req.params;
      const { page, limit, startDate, endDate } = req.query;

      if (req.user.role === 'patient' && patientId !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'Access denied'
        });
      }

      const options = {
        page: parseInt(page) || 1,
        limit: parseInt(limit) || 10,
        startDate,
        endDate
      };

      const summaries = await patientRepository.findPatientMedicalHistory(patientId, options);
      const total = await patientRepository.countPatientRecords(patientId);

      res.status(200).json({
        success: true,
        data: {
          summaries,
          pagination: {
            total,
            page: options.page,
            limit: options.limit,
            pages: Math.ceil(total / options.limit)
          }
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error fetching medical history',
        error: error.message
      });
    }
  }

  async getMyMedicalHistory(req, res) {
    try {
      const { page, limit, startDate, endDate } = req.query;

      const options = {
        page: parseInt(page) || 1,
        limit: parseInt(limit) || 10,
        startDate,
        endDate
      };

      const summaries = await patientRepository.findPatientMedicalHistory(req.user.id, options);
      const total = await patientRepository.countPatientRecords(req.user.id);

      res.status(200).json({
        success: true,
        data: {
          summaries,
          pagination: {
            total,
            page: options.page,
            limit: options.limit,
            pages: Math.ceil(total / options.limit)
          }
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error fetching medical history',
        error: error.message
      });
    }
  }

  async getDoctorMedicalSummaries(req, res) {
    try {
      const { page, limit } = req.query;

      const options = {
        page: parseInt(page) || 1,
        limit: parseInt(limit) || 10
      };

      const summaries = await patientRepository.findDoctorMedicalSummaries(req.user.id, options);

      res.status(200).json({
        success: true,
        data: { summaries, count: summaries.length }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error fetching medical summaries',
        error: error.message
      });
    }
  }

  async updateMedicalSummary(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      const summary = await patientRepository.findMedicalSummaryById(id);

      if (!summary) {
        return res.status(404).json({
          success: false,
          message: 'Medical summary not found'
        });
      }

      if (req.user.role === 'doctor' && summary.doctor._id.toString() !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'Access denied'
        });
      }

      const updatedSummary = await patientRepository.updateMedicalSummary(id, updateData);

      res.status(200).json({
        success: true,
        message: 'Medical summary updated successfully',
        data: { summary: updatedSummary }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error updating medical summary',
        error: error.message
      });
    }
  }

  async deleteMedicalSummary(req, res) {
    try {
      const { id } = req.params;

      const summary = await patientRepository.findMedicalSummaryById(id);

      if (!summary) {
        return res.status(404).json({
          success: false,
          message: 'Medical summary not found'
        });
      }

      await patientRepository.deleteMedicalSummary(id);

      res.status(200).json({
        success: true,
        message: 'Medical summary deleted successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error deleting medical summary',
        error: error.message
      });
    }
  }

  async getPatientAllergies(req, res) {
    try {
      const { patientId } = req.params;

      if (req.user.role === 'patient' && patientId !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'Access denied'
        });
      }

      const allergies = await patientRepository.getPatientAllergies(patientId);

      res.status(200).json({
        success: true,
        data: { allergies, count: allergies.length }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error fetching patient allergies',
        error: error.message
      });
    }
  }

  async getPatientPrescriptionHistory(req, res) {
    try {
      const { patientId } = req.params;

      if (req.user.role === 'patient' && patientId !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'Access denied'
        });
      }

      const prescriptions = await patientRepository.getPatientPrescriptionHistory(patientId);

      res.status(200).json({
        success: true,
        data: { prescriptions, count: prescriptions.length }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error fetching prescription history',
        error: error.message
      });
    }
  }

  async searchMedicalSummaries(req, res) {
    try {
      const searchCriteria = req.query;
      const summaries = await patientRepository.searchMedicalSummaries(searchCriteria);

      res.status(200).json({
        success: true,
        data: { summaries, count: summaries.length }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error searching medical summaries',
        error: error.message
      });
    }
  }
}

module.exports = new PatientController();
