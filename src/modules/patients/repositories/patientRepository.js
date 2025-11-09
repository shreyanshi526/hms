const MedicalSummary = require('../models/MedicalSummary');

class PatientRepository {
  async createMedicalSummary(summaryData) {
    const summary = new MedicalSummary(summaryData);
    return await summary.save();
  }

  async findMedicalSummaryById(id) {
    return await MedicalSummary.findById(id)
      .populate('patient', 'firstName lastName email phoneNumber')
      .populate('doctor', 'firstName lastName specialization')
      .populate('appointment');
  }

  async findPatientMedicalHistory(patientId, options = {}) {
    const { page = 1, limit = 10, startDate, endDate } = options;
    const filter = { patient: patientId };

    if (startDate || endDate) {
      filter.visitDate = {};
      if (startDate) filter.visitDate.$gte = new Date(startDate);
      if (endDate) filter.visitDate.$lte = new Date(endDate);
    }

    return await MedicalSummary.find(filter)
      .populate('doctor', 'firstName lastName specialization')
      .populate('appointment')
      .sort('-visitDate')
      .limit(limit)
      .skip((page - 1) * limit);
  }

  async countPatientRecords(patientId) {
    return await MedicalSummary.countDocuments({ patient: patientId });
  }

  async findDoctorMedicalSummaries(doctorId, options = {}) {
    const { page = 1, limit = 10 } = options;

    return await MedicalSummary.find({ doctor: doctorId })
      .populate('patient', 'firstName lastName email phoneNumber')
      .populate('appointment')
      .sort('-visitDate')
      .limit(limit)
      .skip((page - 1) * limit);
  }

  async updateMedicalSummary(id, updateData) {
    return await MedicalSummary.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    )
      .populate('patient', 'firstName lastName email phoneNumber')
      .populate('doctor', 'firstName lastName specialization')
      .populate('appointment');
  }

  async deleteMedicalSummary(id) {
    return await MedicalSummary.findByIdAndDelete(id);
  }

  async getPatientAllergies(patientId) {
    const summaries = await MedicalSummary.find({ patient: patientId })
      .select('allergies')
      .sort('-visitDate');

    const allergiesSet = new Map();

    summaries.forEach(summary => {
      if (summary.allergies && summary.allergies.length > 0) {
        summary.allergies.forEach(allergy => {
          if (!allergiesSet.has(allergy.allergen)) {
            allergiesSet.set(allergy.allergen, allergy);
          }
        });
      }
    });

    return Array.from(allergiesSet.values());
  }

  async getPatientPrescriptionHistory(patientId) {
    return await MedicalSummary.find({
      patient: patientId,
      'prescriptions.0': { $exists: true }
    })
      .select('visitDate doctor prescriptions')
      .populate('doctor', 'firstName lastName specialization')
      .sort('-visitDate')
      .limit(20);
  }

  async searchMedicalSummaries(searchCriteria) {
    const { patientId, doctorId, diagnosis, startDate, endDate } = searchCriteria;
    const filter = {};

    if (patientId) filter.patient = patientId;
    if (doctorId) filter.doctor = doctorId;
    if (diagnosis) filter.diagnosis = { $regex: diagnosis, $options: 'i' };

    if (startDate || endDate) {
      filter.visitDate = {};
      if (startDate) filter.visitDate.$gte = new Date(startDate);
      if (endDate) filter.visitDate.$lte = new Date(endDate);
    }

    return await MedicalSummary.find(filter)
      .populate('patient', 'firstName lastName email')
      .populate('doctor', 'firstName lastName specialization')
      .sort('-visitDate');
  }
}

module.exports = new PatientRepository();
