import { Express } from "express";
import { Server as HttpServer } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { isAdmin } from "./auth";
import { storage } from "./storage";
import { User } from "@shared/schema";

interface ChatMessage {
  type: 'message';
  userId: number;
  username: string;
  text: string;
  timestamp: Date;
}

interface UserStatusMessage {
  type: 'status';
  userId: number;
  username: string;
  status: 'online' | 'offline';
  timestamp: Date;
}

type WSMessage = ChatMessage | UserStatusMessage;

// Map to store active connections
const activeConnections = new Map<number, WebSocket>();

export function setupChatServer(app: Express, httpServer: HttpServer) {
  // Set up WebSocket server
  const wss = new WebSocketServer({ 
    server: httpServer,
    path: '/api/admin/chat',
  });
  
  // Handle new WebSocket connections
  wss.on('connection', async (ws, req) => {
    // Check if the user is authenticated and is an admin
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
      
      // Store the connection
      activeConnections.set(userId, ws);
      
      // Broadcast user join status
      broadcastStatus(user, 'online');
      
      // Load recent chat history
      if (storage.getChatMessages) {
        const messages = await storage.getChatMessages();
        // Send the last 50 messages to the client
        const recentMessages = messages.slice(0, 50);
        
        recentMessages.forEach(msg => {
          ws.send(JSON.stringify({
            type: 'message',
            userId: msg.userId,
            username: '', // We don't have this info in the stored messages
            text: msg.message,
            timestamp: msg.timestamp,
          }));
        });
      }
      
      // Handle incoming messages
      ws.on('message', async (data) => {
        try {
          const message = JSON.parse(data.toString()) as { text: string };
          
          if (typeof message.text !== 'string' || message.text.trim() === '') {
            return;
          }
          
          // Store the message in the database
          if (storage.createChatMessage) {
            await storage.createChatMessage({
              userId,
              message: message.text,
              // The following line ensures we store the username in the message for persistence
              username: user.username
            });
          }
          
          // Broadcast to all connected clients
          const chatMessage: ChatMessage = {
            type: 'message',
            userId,
            username: user.username,
            text: message.text,
            timestamp: new Date(),
          };
          
          broadcastMessage(chatMessage);
        } catch (error) {
          console.error('Error processing message:', error);
        }
      });
      
      // Handle disconnection
      ws.on('close', () => {
        activeConnections.delete(userId);
        broadcastStatus(user, 'offline');
      });
    } catch (error) {
      console.error('Error in chat connection:', error);
      ws.close(1011, 'Internal server error');
    }
  });
  
  // Setup REST API routes for chat
  app.get('/api/admin/chat/history', isAdmin, async (req, res) => {
    try {
      if (!storage.getChatMessages) {
        return res.status(501).json({ message: 'Chat history not supported' });
      }
      
      const messages = await storage.getChatMessages();
      const messagesWithUsernames = await Promise.all(
        messages.map(async (msg) => {
          const user = await storage.getUser(msg.userId);
          return {
            id: msg.id,
            userId: msg.userId,
            username: user?.username || 'Unknown',
            text: msg.message,
            timestamp: msg.timestamp,
          };
        })
      );
      
      res.json(messagesWithUsernames);
    } catch (error) {
      console.error('Error fetching chat history:', error);
      res.status(500).json({ message: 'Failed to fetch chat history' });
    }
  });
  
  return wss;
}

// Broadcast a chat message to all connected clients
function broadcastMessage(message: ChatMessage) {
  const messageStr = JSON.stringify(message);
  activeConnections.forEach((ws) => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(messageStr);
    }
  });
}

// Broadcast user status to all connected clients
function broadcastStatus(user: User, status: 'online' | 'offline') {
  const statusMessage: UserStatusMessage = {
    type: 'status',
    userId: user.id,
    username: user.username,
    status,
    timestamp: new Date(),
  };
  
  const messageStr = JSON.stringify(statusMessage);
  activeConnections.forEach((ws) => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(messageStr);
    }
  });
}