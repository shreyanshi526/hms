const nodemailer = require('nodemailer');
require('dotenv').config();

// Use your real email service credentials or a free test one like Ethereal or Gmail App Password
const transporter = nodemailer.createTransport({
  service: 'gmail', // or use: host, port, secure for custom SMTP
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

/**
 * Sends an email using the configured transporter
 * @param {string} to - Recipient email
 * @param {string} subject - Email subject
 * @param {string} html - HTML content
 */
async function sendEmail(to, subject, html) {
  try {
    const info = await transporter.sendMail({
      from: `"HealthCare App" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
    });
    console.log(`📧 Email sent to ${to}: ${info.messageId}`);
  } catch (error) {
    console.error('❌ Error sending email:', error);
  }
}

module.exports = { sendEmail };
