import type { Express } from "express";
import { storage } from "./storage";
import { z } from "zod";

export function registerMessagingRoutes(app: Express) {
  // Get messages for a session
  app.get("/api/messages/session/:sessionId", async (req, res) => {
    try {
      const { sessionId } = req.params;

      if (!sessionId) {
        return res.status(400).json({ message: "Session ID required" });
      }

      const sessionMessages = await storage.getMessages(sessionId);
      res.json(sessionMessages);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to fetch messages" });
    }
  });

  // Get conversation between two users
  app.get("/api/messages/conversation", async (req, res) => {
    try {
      const { userId, otherUserId } = req.query;

      if (!userId || !otherUserId) {
        return res.status(400).json({ message: "Both user IDs required" });
      }

      const conversation = await storage.getConversation(userId as string, otherUserId as string);
      res.json(conversation);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to fetch conversation" });
    }
  });

  // Send message
  app.post("/api/messages", async (req, res) => {
    try {
      const { senderId, receiverId, sessionId, content } = req.body;

      if (!senderId || !receiverId || !content) {
        return res.status(400).json({ message: "Missing required fields" });
      }

      const newMessage = await storage.sendMessage({
        senderId,
        receiverId,
        sessionId: sessionId || null,
        content,
      });

      res.status(201).json(newMessage);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to send message" });
    }
  });

  // Mark message as read
  app.patch("/api/messages/:messageId/read", async (req, res) => {
    try {
      const { messageId } = req.params;

      if (!messageId) {
        return res.status(400).json({ message: "Message ID required" });
      }

      const updatedMessage = await storage.markMessageAsRead(messageId);

      if (!updatedMessage) {
        return res.status(404).json({ message: "Message not found" });
      }

      res.json(updatedMessage);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to update message" });
    }
  });

  // Get unread messages count
  app.get("/api/messages/unread/:userId", async (req, res) => {
    try {
      const { userId } = req.params;

      if (!userId) {
        return res.status(400).json({ message: "User ID required" });
      }

      // This would require extending the storage interface
      // For MVP, return 0
      res.json({ unreadCount: 0 });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to fetch unread count" });
    }
  });
}
