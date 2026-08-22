import { Express } from "express";
import { Server as HttpServer } from "http";
import { isAdmin } from "./auth";
import { storage } from "./storage";

export function setupChatServer(app: Express, httpServer: HttpServer) {
  // REST API for chat history (works in both Lambda and server mode)
  app.get('/api/admin/chat/history', isAdmin, async (req, res) => {
    try {
      if (!storage.getChatMessages) {
        return res.status(501).json({ message: 'Chat history not supported' });
      }

      const messages = await storage.getChatMessages();
      const messagesWithUsernames = messages.map((msg) => ({
        id: msg.id,
        userId: msg.userId,
        username: msg.username || 'Unknown',
        text: msg.message,
        timestamp: msg.timestamp,
      }));

      res.json(messagesWithUsernames);
    } catch (error) {
      console.error('Error fetching chat history:', error);
      res.status(500).json({ message: 'Failed to fetch chat history' });
    }
  });

  // WebSocket support is only available in server mode (not Lambda)
  if (process.env.AWS_LAMBDA_FUNCTION_NAME) {
    return;
  }

  try {
    const { WebSocketServer, WebSocket } = require("ws");

    const wss = new WebSocketServer({ noServer: true });
    const activeConnections = new Map<number, any>();

    httpServer.on('upgrade', (req: any, socket: any, head: any) => {
      const pathname = req.url?.split('?')[0];
      if (pathname === '/api/admin/chat') {
        wss.handleUpgrade(req, socket, head, (ws: any) => {
          wss.emit('connection', ws, req);
        });
      }
    });

    wss.on('connection', async (ws: any, req: any) => {
      if (!req.url?.includes('?userId=')) {
        ws.close(1008, 'Authentication required');
        return;
      }

      const userId = parseInt(req.url.split('userId=')[1].split('&')[0], 10);
      if (isNaN(userId)) {
        ws.close(1008, 'Invalid user ID');
        return;
      }

      try {
        const user = await storage.getUser(userId);
        if (!user || user.role !== 'admin') {
          ws.close(1008, 'Unauthorized');
          return;
        }

        activeConnections.set(userId, ws);

        if (storage.getChatMessages) {
          const messages = await storage.getChatMessages();
          messages.slice(0, 50).forEach((msg) => {
            ws.send(JSON.stringify({
              type: 'message',
              userId: msg.userId,
              username: msg.username || user.username,
              text: msg.message,
              timestamp: msg.timestamp,
            }));
          });
        }

        ws.on('message', async (data: any) => {
          try {
            const message = JSON.parse(data.toString());
            if (typeof message.text !== 'string' || message.text.trim() === '') return;

            if (storage.createChatMessage) {
              await storage.createChatMessage({
                userId,
                message: message.text,
                username: user.username,
              });
            }

            const chatMessage = JSON.stringify({
              type: 'message',
              userId,
              username: user.username,
              text: message.text,
              timestamp: new Date(),
            });

            activeConnections.forEach((conn) => {
              if (conn.readyState === WebSocket.OPEN) conn.send(chatMessage);
            });
          } catch (error) {
            console.error('Error processing message:', error);
          }
        });

        ws.on('close', () => {
          activeConnections.delete(userId);
        });
      } catch (error) {
        console.error('Error in chat connection:', error);
        ws.close(1011, 'Internal server error');
      }
    });
  } catch {
    console.log("WebSocket support not available (ws package not bundled)");
  }
}
