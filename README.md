# Healthcare Management System API

A comprehensive REST API for healthcare clinic management with real-time WebSocket updates. Built with Node.js, Express, MongoDB, and follows a modular architecture.

## Features

### Core Functionality
- **Appointment Management**: Schedule, update, and manage patient appointments
- **Patient Medical Records**: Maintain comprehensive medical summaries and histories
- **Analytics Dashboard**: Generate insights on appointments, patient visits, and doctor performance
- **Real-time Updates**: WebSocket support for live appointment status updates
- **Role-Based Access Control**: Three user roles (Admin, Doctor, Patient) with JWT authentication

### Security
- JWT-based authentication
- Password hashing with bcrypt
- Role-based authorization
- Rate limiting
- Helmet security headers
- Input validation and sanitization

## Project Structure

```
src/
├── modules/
│   ├── auth/
│   │   ├── models/          # User model
│   │   ├── controllers/     # Auth logic
│   │   ├── repositories/    # Data access layer
│   │   └── routes/          # Auth endpoints
│   ├── appointments/
│   │   ├── models/          # Appointment model
│   │   ├── controllers/     # Appointment logic
│   │   ├── repositories/    # Data access layer
│   │   └── routes/          # Appointment endpoints
│   ├── patients/
│   │   ├── models/          # Medical summary model
│   │   ├── controllers/     # Patient logic
│   │   ├── repositories/    # Data access layer
│   │   └── routes/          # Patient endpoints
│   └── analytics/
│       ├── controllers/     # Analytics logic
│       ├── repositories/    # Analytics queries
│       └── routes/          # Analytics endpoints
├── middleware/
│   ├── authMiddleware.js    # JWT authentication
│   ├── errorMiddleware.js   # Error handling
│   └── validationMiddleware.js
├── config/
│   └── database.js          # MongoDB connection
├── utils/
│   ├── jwtUtils.js          # JWT utilities
│   └── websocketManager.js  # WebSocket handling
├── app.js                   # Express app setup
└── server.js                # Server entry point
```

## Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)

### Setup

1. Clone the repository
2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the root directory:
```env
NODE_ENV=development
PORT=5000

MONGODB_URI=mongodb://localhost:27017/healthcare_management

JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRES_IN=24h

CORS_ORIGIN=*
```

4. Start MongoDB service

5. Run the application:

Development mode:
```bash
npm run dev
```

Production mode:
```bash
npm start
```

## API Endpoints

### Authentication (`/api/auth`)
- `POST /register` - Register a new user
- `POST /login` - Login user
- `GET /profile` - Get user profile (authenticated)
- `PUT /profile` - Update user profile (authenticated)
- `GET /users` - Get all users (admin only)

### Appointments (`/api/appointments`)
- `POST /` - Create new appointment
- `GET /` - Get all appointments (filtered by role)
- `GET /my-appointments` - Get user's appointments
- `GET /upcoming` - Get upcoming appointments (admin/doctor)
- `GET /:id` - Get appointment by ID
- `PUT /:id` - Update appointment
- `PATCH /:id/status` - Update appointment status
- `DELETE /:id` - Delete appointment (admin only)

### Patients (`/api/patients`)
- `POST /medical-summaries` - Create medical summary (doctor/admin)
- `GET /medical-summaries/my-history` - Get patient's own medical history
- `GET /medical-summaries/doctor-summaries` - Get doctor's summaries
- `GET /medical-summaries/search` - Search medical summaries
- `GET /medical-summaries/:id` - Get medical summary by ID
- `GET /:patientId/medical-history` - Get patient's medical history
- `GET /:patientId/allergies` - Get patient's allergies
- `GET /:patientId/prescriptions` - Get patient's prescription history
- `PUT /medical-summaries/:id` - Update medical summary
- `DELETE /medical-summaries/:id` - Delete medical summary (admin only)

### Analytics (`/api/analytics`)
- `GET /dashboard` - Get comprehensive dashboard data (admin)
- `GET /appointment-stats` - Get appointment statistics (admin)
- `GET /appointments-by-date` - Get appointments by date (admin)
- `GET /doctor-performance` - Get doctor performance metrics (admin)
- `GET /patient-visit-patterns` - Get patient visit patterns (admin)
- `GET /appointment-time-distribution` - Get time slot distribution (admin)
- `GET /common-diagnoses` - Get most common diagnoses (admin/doctor)
- `GET /system-overview` - Get system overview stats (admin)

## User Roles

### Admin
- Full access to all features
- Manage appointments, users, and medical records
- View all analytics and reports
- Delete records

### Doctor
- View assigned appointments
- Create and update medical summaries
- Add notes to patient records
- View patient medical histories
- Access diagnosis statistics

### Patient
- View own appointment history
- Receive real-time appointment updates
- Access own medical records
- View prescriptions and allergies

## WebSocket Integration

### Connection
Connect to WebSocket at: `ws://localhost:5000`

### Authentication
After connecting, send:
```json
{
  "type": "authenticate",
  "userId": "user_id_here"
}
```

### Events
The server broadcasts these event types:
- `appointment_created` - New appointment scheduled
- `appointment_updated` - Appointment details changed
- `appointment_status_updated` - Status changed
- `appointment_deleted` - Appointment removed

## Data Models

### User
- email, password (hashed)
- firstName, lastName
- role (admin/doctor/patient)
- phoneNumber, specialization
- isActive

### Appointment
- patient, doctor (references)
- appointmentDate, appointmentTime
- duration, status
- reason, notes
- cancellationReason

### Medical Summary
- patient, doctor, appointment (references)
- visitDate, chiefComplaint
- symptoms, diagnosis
- prescriptions (array)
- vitalSigns, labTests, procedures
- allergies, followUpInstructions

## Error Handling

The API uses standard HTTP status codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error

Error responses follow this format:
```json
{
  "success": false,
  "message": "Error description",
  "errors": []
}
```

## Security Best Practices

1. Always use HTTPS in production
2. Keep JWT_SECRET secure and complex
3. Regularly rotate secrets
4. Implement proper CORS settings
5. Monitor rate limits
6. Sanitize all user inputs
7. Keep dependencies updated
8. Use environment variables for sensitive data

## License

ISC
