const appointmentRepository = require('../repositories/appointmentRepository');
const { broadcastAppointmentUpdate } = require('../../../utils/websocketManager');
const { generateAppointmentReportHTML } = require('../../../utils/reportGenerator');
const { sendAppointmentEmail } = require('../../../utils/appointmentEmailServices');
const logger = require('../../../utils/logger');

class AppointmentController {
  async createAppointment(req, res) {
    try {
      const { patient, doctor, appointmentDate, appointmentTime, duration, reason, notes } = req.body;

      const isAvailable = await appointmentRepository.checkDoctorAvailability(
        doctor,
        new Date(appointmentDate),
        appointmentTime
      );

      if (!isAvailable) {
        return res.status(400).json({
          success: false,
          message: 'Doctor is not available at the selected time'
        });
      }

      const appointmentData = {
        patient,
        doctor,
        appointmentDate: new Date(appointmentDate),
        appointmentTime,
        duration: duration || 30,
        reason,
        notes,
        status: 'scheduled'
      };

      const appointment = await appointmentRepository.createAppointment(appointmentData);
      const populatedAppointment = await appointmentRepository.findAppointmentById(appointment._id);

      broadcastAppointmentUpdate({
        type: 'appointment_created',
        appointment: populatedAppointment
      });

      res.status(201).json({
        success: true,
        message: 'Appointment created successfully',
        data: { appointment: populatedAppointment }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error creating appointment',
        error: error.message
      });
    }
  }

  async getAppointments(req, res) {
    try {
      const { status, startDate, endDate, page, limit } = req.query;
      const filter = {};

      if (status) filter.status = status;

      if (startDate || endDate) {
        filter.appointmentDate = {};
        if (startDate) filter.appointmentDate.$gte = new Date(startDate);
        if (endDate) filter.appointmentDate.$lte = new Date(endDate);
      }

      if (req.user.role === 'patient') {
        filter.patient = req.user.id;
      } else if (req.user.role === 'doctor') {
        filter.doctor = req.user.id;
      }

      const options = {
        page: parseInt(page) || 1,
        limit: parseInt(limit) || 10,
        sortBy: '-appointmentDate'
      };

      const appointments = await appointmentRepository.findAllAppointments(filter, options);
      const total = await appointmentRepository.countAppointments(filter);

      res.status(200).json({
        success: true,
        data: {
          appointments,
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
        message: 'Error fetching appointments',
        error: error.message
      });
    }
  }

  async getAppointmentById(req, res) {
    try {
      const { id } = req.params;
      const appointment = await appointmentRepository.findAppointmentById(id);

      if (!appointment) {
        return res.status(404).json({
          success: false,
          message: 'Appointment not found'
        });
      }

      if (
        req.user.role === 'patient' && appointment.patient._id.toString() !== req.user.id ||
        req.user.role === 'doctor' && appointment.doctor._id.toString() !== req.user.id
      ) {
        return res.status(403).json({
          success: false,
          message: 'Access denied'
        });
      }

      res.status(200).json({
        success: true,
        data: { appointment }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error fetching appointment',
        error: error.message
      });
    }
  }

  async updateAppointment(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      const appointment = await appointmentRepository.findAppointmentById(id);

      if (!appointment) {
        return res.status(404).json({
          success: false,
          message: 'Appointment not found'
        });
      }

      if (updateData.appointmentDate || updateData.appointmentTime) {
        const isAvailable = await appointmentRepository.checkDoctorAvailability(
          updateData.doctor || appointment.doctor._id,
          new Date(updateData.appointmentDate || appointment.appointmentDate),
          updateData.appointmentTime || appointment.appointmentTime,
          id
        );

        if (!isAvailable) {
          return res.status(400).json({
            success: false,
            message: 'Doctor is not available at the selected time'
          });
        }
      }

      const updatedAppointment = await appointmentRepository.updateAppointment(id, updateData);

      broadcastAppointmentUpdate({
        type: 'appointment_updated',
        appointment: updatedAppointment
      });
      if (appointment.status === 'cancelled') {
        await sendAppointmentEmail(appointment, 'appointmentCancelled', 'Appointment Cancelled');
      }
      logger.info('test')

      res.status(200).json({
        success: true,
        message: 'Appointment updated successfully',
        data: { appointment: updatedAppointment }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error updating appointment',
        error: error.message
      });
    }
  }

  async updateAppointmentStatus(req, res) {
    try {
      const { id } = req.params;
      const { status, cancellationReason, notes } = req.body;

      const appointment = await appointmentRepository.findAppointmentById(id);

      if (!appointment) {
        return res.status(404).json({
          success: false,
          message: 'Appointment not found'
        });
      }

      const updateData = { status };
      if (cancellationReason) updateData.cancellationReason = cancellationReason;
      if (notes) updateData.notes = notes;

      const updatedAppointment = await appointmentRepository.updateAppointment(id, updateData);

      // Broadcast real-time update
      broadcastAppointmentUpdate({
        type: 'appointment_status_updated',
        appointment: updatedAppointment
      });

      if (status === 'cancelled') {
        await sendAppointmentEmail(updatedAppointment, 'appointmentCancelled', 'Appointment Cancelled');
      } else if (status === 'scheduled') {
        await sendAppointmentEmail(updatedAppointment, 'appointmentScheduled', 'Appointment Scheduled');
      } else {
        await sendAppointmentEmail(updatedAppointment, 'appointmentUpdated', 'Appointment Updated');
      }

      // ✅ Generate report if appointment is completed
      let reportPath = null;
      if (status === 'completed') {
        console.log('im here')
        reportPath = generateAppointmentReportHTML(updatedAppointment);
      }

      res.status(200).json({
        success: true,
        message: 'Appointment status updated successfully',
        data: {
          appointment: updatedAppointment,
          reportPath  // return file path or URL to client
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error updating appointment status',
        error: error.message
      });
    }
  }

  async deleteAppointment(req, res) {
    try {
      const { id } = req.params;

      const appointment = await appointmentRepository.findAppointmentById(id);

      if (!appointment) {
        return res.status(404).json({
          success: false,
          message: 'Appointment not found'
        });
      }

      await appointmentRepository.deleteAppointment(id);

      broadcastAppointmentUpdate({
        type: 'appointment_deleted',
        appointmentId: id
      });

      res.status(200).json({
        success: true,
        message: 'Appointment deleted successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error deleting appointment',
        error: error.message
      });
    }
  }

  async getMyAppointments(req, res) {
    try {
      const { status, startDate, endDate } = req.query;
      const options = { status, startDate, endDate };

      let appointments;

      if (req.user.role === 'patient') {
        appointments = await appointmentRepository.findAppointmentsByPatient(req.user.id, options);
      } else if (req.user.role === 'doctor') {
        appointments = await appointmentRepository.findAppointmentsByDoctor(req.user.id, options);
      } else {
        return res.status(403).json({
          success: false,
          message: 'Access denied'
        });
      }

      res.status(200).json({
        success: true,
        data: { appointments, count: appointments.length }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error fetching appointments',
        error: error.message
      });
    }
  }

  async getUpcomingAppointments(req, res) {
    try {
      const { days } = req.query;
      const appointments = await appointmentRepository.getUpcomingAppointments(parseInt(days) || 7);

      res.status(200).json({
        success: true,
        data: { appointments, count: appointments.length }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error fetching upcoming appointments',
        error: error.message
      });
    }
  }
}

module.exports = new AppointmentController();
