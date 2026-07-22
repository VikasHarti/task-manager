import { WebSocketServer, WebSocket } from 'ws';

let wss = null;

export function initWebSocketServer(server) {
  wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws, req) => {
    console.log('[WebSockets] New client connected to task stream.');

    // Send connection welcome message
    ws.send(JSON.stringify({ type: 'SYSTEM', message: 'Connected to TaskFlow Pro Real-Time Stream' }));

    ws.on('message', (message) => {
      try {
        const parsed = JSON.parse(message);
        console.log('[WebSockets] Received event:', parsed.type);
      } catch (err) {
        console.error('[WebSockets] Message parse error:', err);
      }
    });

    ws.on('close', () => {
      console.log('[WebSockets] Client disconnected.');
    });
  });

  console.log('[WebSockets] Server initialized on path /ws');
}

export function broadcastTaskEvent(eventType, taskData) {
  if (!wss) return;

  const payload = JSON.stringify({
    type: eventType,
    data: taskData,
    timestamp: new Date().toISOString()
  });

  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(payload);
    }
  });
}
