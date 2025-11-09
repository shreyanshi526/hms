const WebSocket = require('ws');

class WebSocketManager {
  constructor() {
    this.wss = null;
    this.clients = new Map();
  }

  initialize(server) {
    this.wss = new WebSocket.Server({ server });

    this.wss.on('connection', (ws, req) => {
      console.log('New WebSocket connection');

      ws.on('message', (message) => {
        try {
          const data = JSON.parse(message);

          if (data.type === 'authenticate') {
            this.clients.set(data.userId, ws);
            console.log(`User ${data.userId} authenticated for WebSocket`);

            ws.send(JSON.stringify({
              type: 'authenticated',
              message: 'Successfully connected to appointment updates'
            }));
          }
        } catch (error) {
          console.error('WebSocket message error:', error);
        }
      });

      ws.on('close', () => {
        for (const [userId, client] of this.clients.entries()) {
          if (client === ws) {
            this.clients.delete(userId);
            console.log(`User ${userId} disconnected`);
            break;
          }
        }
      });

      ws.on('error', (error) => {
        console.error('WebSocket error:', error);
      });
    });

    console.log('WebSocket server initialized');
  }

  sendToUser(userId, data) {
    const client = this.clients.get(userId);
    if (client && client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify(data));
    }
  }

  broadcast(data) {
    this.wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify(data));
      }
    });
  }

  broadcastAppointmentUpdate(data) {
    this.broadcast({
      type: 'appointment_update',
      timestamp: new Date().toISOString(),
      ...data
    });
  }
}

const websocketManager = new WebSocketManager();

module.exports = {
  websocketManager,
  broadcastAppointmentUpdate: (data) => websocketManager.broadcastAppointmentUpdate(data)
};
