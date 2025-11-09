const Appointment = require('../models/Appointment');

class AppointmentRepository {
  async createAppointment(appointmentData) {
    const appointment = new Appointment(appointmentData);
    return await appointment.save();
  }

  async findAppointmentById(id) {
    return await Appointment.findById(id)
      .populate('patient', 'firstName lastName email phoneNumber')
      .populate('doctor', 'firstName lastName email specialization');
  }

  async findAllAppointments(filter = {}, options = {}) {
    const { page = 1, limit = 10, sortBy = '-appointmentDate' } = options;

    return await Appointment.find(filter)
      .populate('patient', 'firstName lastName email phoneNumber')
      .populate('doctor', 'firstName lastName email specialization')
      .sort(sortBy)
      .limit(limit)
      .skip((page - 1) * limit);
  }

  async countAppointments(filter = {}) {
    return await Appointment.countDocuments(filter);
  }

  async updateAppointment(id, updateData) {
    return await Appointment.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    )
      .populate('patient', 'firstName lastName email phoneNumber')
      .populate('doctor', 'firstName lastName email specialization');
  }

  async deleteAppointment(id) {
    return await Appointment.findByIdAndDelete(id);
  }

  async findAppointmentsByPatient(patientId, options = {}) {
    const { status, startDate, endDate } = options;
    const filter = { patient: patientId };

    if (status) {
      filter.status = status;
    }

    if (startDate || endDate) {
      filter.appointmentDate = {};
      if (startDate) filter.appointmentDate.$gte = new Date(startDate);
      if (endDate) filter.appointmentDate.$lte = new Date(endDate);
    }

    return await Appointment.find(filter)
      .populate('doctor', 'firstName lastName email specialization')
      .sort('-appointmentDate');
  }

  async findAppointmentsByDoctor(doctorId, options = {}) {
    const { status, date } = options;
    const filter = { doctor: doctorId };

    if (status) {
      filter.status = status;
    }

    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      filter.appointmentDate = { $gte: startOfDay, $lte: endOfDay };
    }

    return await Appointment.find(filter)
      .populate('patient', 'firstName lastName email phoneNumber')
      .sort('appointmentDate appointmentTime');
  }

  async checkDoctorAvailability(doctorId, appointmentDate, appointmentTime, excludeAppointmentId = null) {
    const filter = {
      doctor: doctorId,
      appointmentDate,
      appointmentTime,
      status: { $nin: ['cancelled', 'no-show'] }
    };

    if (excludeAppointmentId) {
      filter._id = { $ne: excludeAppointmentId };
    }

    const existingAppointment = await Appointment.findOne(filter);
    return !existingAppointment;
  }

  async getUpcomingAppointments(days = 7) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + days);
    futureDate.setHours(23, 59, 59, 999);

    return await Appointment.find({
      appointmentDate: { $gte: today, $lte: futureDate },
      status: { $nin: ['cancelled', 'completed'] }
    })
      .populate('patient', 'firstName lastName email phoneNumber')
      .populate('doctor', 'firstName lastName email specialization')
      .sort('appointmentDate appointmentTime');
  }
}

module.exports = new AppointmentRepository();
