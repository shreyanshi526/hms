const Appointment = require('../../appointments/models/Appointment');
const MedicalSummary = require('../../patients/models/MedicalSummary');
const User = require('../../auth/models/User');

class AnalyticsRepository {
  async getAppointmentStats(startDate, endDate) {
    const matchStage = {};

    if (startDate || endDate) {
      matchStage.appointmentDate = {};
      if (startDate) matchStage.appointmentDate.$gte = new Date(startDate);
      if (endDate) matchStage.appointmentDate.$lte = new Date(endDate);
    }

    const stats = await Appointment.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const totalAppointments = await Appointment.countDocuments(matchStage);

    return {
      totalAppointments,
      byStatus: stats.reduce((acc, stat) => {
        acc[stat._id] = stat.count;
        return acc;
      }, {})
    };
  }

  async getAppointmentsByDate(startDate, endDate) {
    const matchStage = {};

    if (startDate || endDate) {
      matchStage.appointmentDate = {};
      if (startDate) matchStage.appointmentDate.$gte = new Date(startDate);
      if (endDate) matchStage.appointmentDate.$lte = new Date(endDate);
    }

    return await Appointment.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: {
            year: { $year: '$appointmentDate' },
            month: { $month: '$appointmentDate' },
            day: { $dayOfMonth: '$appointmentDate' }
          },
          count: { $sum: 1 },
          scheduled: {
            $sum: { $cond: [{ $eq: ['$status', 'scheduled'] }, 1, 0] }
          },
          completed: {
            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
          },
          cancelled: {
            $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] }
          }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 }
      }
    ]);
  }

  async getDoctorPerformance(doctorId = null, startDate, endDate) {
    const matchStage = {};

    if (doctorId) {
      matchStage.doctor = doctorId;
    }

    if (startDate || endDate) {
      matchStage.appointmentDate = {};
      if (startDate) matchStage.appointmentDate.$gte = new Date(startDate);
      if (endDate) matchStage.appointmentDate.$lte = new Date(endDate);
    }

    return await Appointment.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: '$doctor',
          totalAppointments: { $sum: 1 },
          completedAppointments: {
            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
          },
          cancelledAppointments: {
            $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] }
          },
          noShowAppointments: {
            $sum: { $cond: [{ $eq: ['$status', 'no-show'] }, 1, 0] }
          }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'doctor'
        }
      },
      {
        $unwind: '$doctor'
      },
      {
        $project: {
          doctorId: '$_id',
          doctorName: {
            $concat: ['$doctor.firstName', ' ', '$doctor.lastName']
          },
          specialization: '$doctor.specialization',
          totalAppointments: 1,
          completedAppointments: 1,
          cancelledAppointments: 1,
          noShowAppointments: 1,
          completionRate: {
            $multiply: [
              { $divide: ['$completedAppointments', '$totalAppointments'] },
              100
            ]
          }
        }
      },
      {
        $sort: { totalAppointments: -1 }
      }
    ]);
  }

  async getPatientVisitPatterns(patientId = null, startDate, endDate) {
    const matchStage = {};

    if (patientId) {
      matchStage.patient = patientId;
    }

    if (startDate || endDate) {
      matchStage.appointmentDate = {};
      if (startDate) matchStage.appointmentDate.$gte = new Date(startDate);
      if (endDate) matchStage.appointmentDate.$lte = new Date(endDate);
    }

    return await Appointment.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: '$patient',
          totalVisits: { $sum: 1 },
          completedVisits: {
            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
          },
          cancelledVisits: {
            $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] }
          },
          lastVisit: { $max: '$appointmentDate' },
          firstVisit: { $min: '$appointmentDate' }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'patient'
        }
      },
      {
        $unwind: '$patient'
      },
      {
        $project: {
          patientId: '$_id',
          patientName: {
            $concat: ['$patient.firstName', ' ', '$patient.lastName']
          },
          email: '$patient.email',
          totalVisits: 1,
          completedVisits: 1,
          cancelledVisits: 1,
          lastVisit: 1,
          firstVisit: 1
        }
      },
      {
        $sort: { totalVisits: -1 }
      }
    ]);
  }

  async getAppointmentTimeDistribution(startDate, endDate) {
    const matchStage = {};

    if (startDate || endDate) {
      matchStage.appointmentDate = {};
      if (startDate) matchStage.appointmentDate.$gte = new Date(startDate);
      if (endDate) matchStage.appointmentDate.$lte = new Date(endDate);
    }

    return await Appointment.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: '$appointmentTime',
          count: { $sum: 1 }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ]);
  }

  async getMostCommonDiagnoses(limit = 10) {
    return await MedicalSummary.aggregate([
      {
        $match: {
          diagnosis: { $exists: true, $ne: null, $ne: '' }
        }
      },
      {
        $group: {
          _id: '$diagnosis',
          count: { $sum: 1 }
        }
      },
      {
        $sort: { count: -1 }
      },
      {
        $limit: limit
      }
    ]);
  }

  async getSystemOverview() {
    const totalUsers = await User.countDocuments({ isActive: true });
    const totalPatients = await User.countDocuments({ role: 'patient', isActive: true });
    const totalDoctors = await User.countDocuments({ role: 'doctor', isActive: true });
    const totalAppointments = await Appointment.countDocuments();
    const totalMedicalRecords = await MedicalSummary.countDocuments();

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todayAppointments = await Appointment.countDocuments({
      appointmentDate: { $gte: today, $lt: tomorrow }
    });

    return {
      totalUsers,
      totalPatients,
      totalDoctors,
      totalAppointments,
      totalMedicalRecords,
      todayAppointments
    };
  }
}

module.exports = new AnalyticsRepository();
