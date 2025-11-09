const analyticsRepository = require('../repositories/analyticsRepository');

class AnalyticsController {
  async getAppointmentStats(req, res) {
    try {
      const { startDate, endDate } = req.query;
      const stats = await analyticsRepository.getAppointmentStats(startDate, endDate);

      res.status(200).json({
        success: true,
        data: stats
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error fetching appointment statistics',
        error: error.message
      });
    }
  }

  async getAppointmentsByDate(req, res) {
    try {
      const { startDate, endDate } = req.query;
      const appointments = await analyticsRepository.getAppointmentsByDate(startDate, endDate);

      res.status(200).json({
        success: true,
        data: { appointments }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error fetching appointments by date',
        error: error.message
      });
    }
  }

  async getDoctorPerformance(req, res) {
    try {
      const { doctorId, startDate, endDate } = req.query;
      const performance = await analyticsRepository.getDoctorPerformance(doctorId, startDate, endDate);

      res.status(200).json({
        success: true,
        data: { doctors: performance }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error fetching doctor performance',
        error: error.message
      });
    }
  }

  async getPatientVisitPatterns(req, res) {
    try {
      const { patientId, startDate, endDate } = req.query;
      const patterns = await analyticsRepository.getPatientVisitPatterns(patientId, startDate, endDate);

      res.status(200).json({
        success: true,
        data: { patients: patterns }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error fetching patient visit patterns',
        error: error.message
      });
    }
  }

  async getAppointmentTimeDistribution(req, res) {
    try {
      const { startDate, endDate } = req.query;
      const distribution = await analyticsRepository.getAppointmentTimeDistribution(startDate, endDate);

      res.status(200).json({
        success: true,
        data: { distribution }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error fetching appointment time distribution',
        error: error.message
      });
    }
  }

  async getMostCommonDiagnoses(req, res) {
    try {
      const { limit } = req.query;
      const diagnoses = await analyticsRepository.getMostCommonDiagnoses(parseInt(limit) || 10);

      res.status(200).json({
        success: true,
        data: { diagnoses }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error fetching common diagnoses',
        error: error.message
      });
    }
  }

  async getSystemOverview(req, res) {
    try {
      const overview = await analyticsRepository.getSystemOverview();

      res.status(200).json({
        success: true,
        data: overview
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error fetching system overview',
        error: error.message
      });
    }
  }

  async getDashboard(req, res) {
    try {
      const { startDate, endDate } = req.query;

      const [
        systemOverview,
        appointmentStats,
        doctorPerformance,
        appointmentsByDate
      ] = await Promise.all([
        analyticsRepository.getSystemOverview(),
        analyticsRepository.getAppointmentStats(startDate, endDate),
        analyticsRepository.getDoctorPerformance(null, startDate, endDate),
        analyticsRepository.getAppointmentsByDate(startDate, endDate)
      ]);

      res.status(200).json({
        success: true,
        data: {
          overview: systemOverview,
          appointments: appointmentStats,
          doctors: doctorPerformance,
          trends: appointmentsByDate
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error fetching dashboard data',
        error: error.message
      });
    }
  }
}

module.exports = new AnalyticsController();
