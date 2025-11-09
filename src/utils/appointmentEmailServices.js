const ejs = require('ejs');
const { sendEmail } = require('./emailService');
const path = require('path');
const doc = require('pdfkit');

/**
 * Sends an appointment email to patient and doctor
 * @param {Object} appointment - appointment object
 * @param {string} templateName - name of the EJS template (without .ejs)
 * @param {string} subject - email subject
 */
async function sendAppointmentEmail(appointment, templateName, subject) {
  const templatePath = path.join(__dirname, '../views/mails', `${templateName}.ejs`);

  const patientEmail = appointment.patient?.email;
  const doctorEmail = appointment.doctor?.email;

  const html = await ejs.renderFile(templatePath, {
    patientName: `${appointment.patient.firstName} ${appointment.patient.lastName}`,
    doctorName: `${appointment.doctor.firstName} ${appointment.doctor.lastName}`,
    appointmentDate: appointment.appointmentDate.toISOString().split('T')[0],
    appointmentTime: appointment.appointmentTime,
    status: appointment.status,
    cancellationReason: appointment.cancellationReason || '',
    notes: appointment.notes || '',
    reason: appointment.reason || ''
  });
  console.log('Patient Email:', patientEmail);
  console.log('Doctor Email:', doctorEmail);

  // Send to both patient and doctor
  await sendEmail(patientEmail, subject, html);
  await sendEmail(doctorEmail, subject, html);
}

module.exports = { sendAppointmentEmail };
