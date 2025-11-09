require('dotenv').config();
const http = require('http');
const app = require('./app');
const connectDB = require('./config/database');
const { websocketManager } = require('./utils/websocketManager');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    const server = http.createServer(app);

    websocketManager.initialize(server);

    server.listen(PORT, () => {
      console.log(`
╔════════════════════════════════════════════════════════════╗
║   Healthcare Management System API Server                  ║
║   Server running on port: ${PORT}                          ║
║   Environment: ${process.env.NODE_ENV || 'development'}    ║
║   WebSocket: Enabled                                        ║
╚════════════════════════════════════════════════════════════╝
      `);
    });

    process.on('unhandledRejection', (err) => {
      console.error('Unhandled Rejection:', err);
      server.close(() => process.exit(1));
    });

  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
