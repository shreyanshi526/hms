const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');


async function generateAppointmentReportHTML(appointment) {
  const htmlContent = `
    <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; color: #333; }
          h1 { text-align: center; color: #2c3e50; }
          .label { font-weight: bold; }
          .status.completed { color: green; }
          .status.in-progress { color: orange; }
          .status.cancelled { color: red; }
          .footer { text-align: right; font-size: 10px; color: #999; margin-top: 50px; }
        </style>
      </head>
      <body>
        <h1>Appointment Report</h1>
        <p><span class="label">Appointment ID:</span> ${appointment._id}</p>
        <p><span class="label">Patient:</span> ${appointment.patientName || appointment.patient}</p>
        <p><span class="label">Doctor:</span> ${appointment.doctorName || appointment.doctor}</p>
        <p><span class="label">Date:</span> ${appointment.appointmentDate}</p>
        <p><span class="label">Time:</span> ${appointment.appointmentTime}</p>
        <p class="status ${appointment.status.replace(/\s/g,'-')}"><span class="label">Status:</span> ${appointment.status}</p>
        ${appointment.reason ? `<p><span class="label">Reason:</span> ${appointment.reason}</p>` : ''}
        ${appointment.notes ? `<p><span class="label">Notes:</span> ${appointment.notes}</p>` : ''}
        ${appointment.cancellationReason ? `<p><span class="label">Cancellation Reason:</span> ${appointment.cancellationReason}</p>` : ''}
        <div class="footer">Generated on: ${new Date().toLocaleString()}</div>
      </body>
    </html>
  `;

  const filePath = path.join(process.cwd(), `reports/appointment-${appointment._id}.pdf`);
  if (!fs.existsSync(path.dirname(filePath))) {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
  }

  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  await page.setContent(htmlContent, { waitUntil: 'networkidle0' });
  await page.pdf({ path: filePath, format: 'A4', printBackground: true });
  await browser.close();

  return filePath;
}

module.exports = { generateAppointmentReportHTML }