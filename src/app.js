const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const authRoutes = require('./modules/auth/routes/authRoutes');
const appointmentRoutes = require('./modules/appointments/routes/appointmentRoutes');
const patientRoutes = require('./modules/patients/routes/patientRoutes');
const analyticsRoutes = require('./modules/analytics/routes/analyticsRoutes');
const { errorHandler, notFound } = require('./middleware/errorMiddleware');
const morgan = require('morgan');
const logger = require('./utils/logger')


const app = express();

app.use(helmet());

app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

const stream = {
  write: (message) => logger.info(message.trim()),
};

app.use(morgan('combined', { stream }));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many requests from this IP, please try again later.'
});

app.use('/api/', limiter);

app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Healthcare Management API is running',
    timestamp: new Date().toISOString()
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/analytics', analyticsRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
