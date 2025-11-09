const mongoose = require('mongoose');

const medicalSummarySchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  appointment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Appointment'
  },
  doctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  visitDate: {
    type: Date,
    required: true,
    default: Date.now
  },
  chiefComplaint: {
    type: String,
    required: true,
    trim: true
  },
  symptoms: [{
    type: String,
    trim: true
  }],
  diagnosis: {
    type: String,
    trim: true
  },
  prescriptions: [{
    medication: {
      type: String,
      required: true,
      trim: true
    },
    dosage: {
      type: String,
      required: true,
      trim: true
    },
    frequency: {
      type: String,
      required: true,
      trim: true
    },
    duration: {
      type: String,
      required: true,
      trim: true
    },
    instructions: {
      type: String,
      trim: true
    }
  }],
  vitalSigns: {
    bloodPressure: String,
    heartRate: Number,
    temperature: Number,
    weight: Number,
    height: Number,
    oxygenSaturation: Number
  },
  labTests: [{
    testName: String,
    result: String,
    date: Date
  }],
  procedures: [{
    name: String,
    description: String,
    date: Date
  }],
  allergies: [{
    allergen: String,
    reaction: String,
    severity: {
      type: String,
      enum: ['mild', 'moderate', 'severe']
    }
  }],
  followUpInstructions: {
    type: String,
    trim: true
  },
  followUpDate: {
    type: Date
  },
  doctorNotes: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

medicalSummarySchema.index({ patient: 1, visitDate: -1 });
medicalSummarySchema.index({ doctor: 1 });
medicalSummarySchema.index({ appointment: 1 });

module.exports = mongoose.model('MedicalSummary', medicalSummarySchema);
