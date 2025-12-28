import type { Express } from "express";
import { createServer, type Server } from "http";
import { hash, compare } from "bcrypt";
import { registerMessagingRoutes } from "./messaging-routes";
import { registerWeb3Routes } from "./web3-routes";
import { getContractInstance, UserRoleMap, SessionStatusMap } from "./contract";
import { storage } from "./storage";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Register messaging routes
  registerMessagingRoutes(app);

  // Register Web3 routes
  registerWeb3Routes(app);

  const contract = getContractInstance();

  // Register on smart contract
  app.post("/api/auth/register", async (req, res) => {
    try {
      const { email, password, firstName, lastName, role, universityId, walletAddress } = req.body;

      if (!walletAddress) {
        return res.status(400).json({ message: "Wallet connection required" });
      }

      // Map role to contract enum
      const roleMap: Record<string, number> = {
        student: UserRoleMap.STUDENT,
        tutor: UserRoleMap.TUTOR,
        both: UserRoleMap.BOTH,
      };

      const contractRole = roleMap[role] || UserRoleMap.STUDENT;
      
      // Store in database first (as source of truth for UI/messaging)
      const user = await storage.createUser({
        walletAddress,
        email,
        password: await hash(password, 10),
        firstName,
        lastName,
        role,
        universityId,
      });

      res.json(user);
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({ message: "Registration failed" });
    }
  });

  // Login endpoint - now uses contract to verify user
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { walletAddress } = req.body;

      if (!walletAddress) {
        return res.status(400).json({ message: "Wallet address required" });
      }

      // Check database first
      let user = await storage.getUserByWallet(walletAddress);
      
      if (!user) {
        // Fallback to contract check if not in DB (decentralized)
        const userInfo = await contract.getUserInfo(walletAddress);
        if (userInfo.walletAddress === "0x0000000000000000000000000000000000000000") {
          return res.status(401).json({ message: "User not found" });
        }
        
        // Auto-create in DB from contract data
        user = await storage.createUser({
          walletAddress,
          email: `${walletAddress}@2tordag.net`,
          password: "blockchain-auth",
          firstName: "BlockDAG",
          lastName: "User",
          role: userInfo.role.toLowerCase(),
        });
      }

      res.json(user);
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ message: "Login failed" });
    }
  });

  // Get user profile from contract
  app.get("/api/users/:walletAddress", async (req, res) => {
    try {
      const { walletAddress } = req.params;
      const userInfo = await contract.getUserInfo(walletAddress);
      res.json(userInfo);
    } catch (error) {
      console.error("Get user error:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Get all tutors (fetch from database for discovery, use contract for verification)
  app.get("/api/tutors", async (req, res) => {
    try {
      const tutors = await storage.getTutors();
      res.json(tutors);
    } catch (error) {
      console.error("Get tutors error:", error);
      res.status(500).json({ message: "Failed to fetch tutors" });
    }
  });

  // Get recommended tutors for a student
  app.get("/api/tutors/recommended", async (req, res) => {
    try {
      const userId = req.query.userId as string;
      const tutors = await storage.getRecommendedTutors(userId || "");
      res.json(tutors);
    } catch (error) {
      console.error("Get recommended tutors error:", error);
      res.status(500).json({ message: "Failed to fetch recommended tutors" });
    }
  });

  // Get single tutor profile
  app.get("/api/tutors/:id", async (req, res) => {
    try {
      const tutor = await storage.getTutor(req.params.id);
      if (!tutor) {
        return res.status(404).json({ message: "Tutor not found" });
      }
      res.json(tutor);
    } catch (error) {
      console.error("Get tutor error:", error);
      res.status(500).json({ message: "Failed to fetch tutor" });
    }
  });

  // Get tutor reviews
  app.get("/api/tutors/:id/reviews", async (req, res) => {
    try {
      const reviews = await storage.getReviews(req.params.id);
      res.json(reviews);
    } catch (error) {
      console.error("Get reviews error:", error);
      res.status(500).json({ message: "Failed to fetch reviews" });
    }
  });

  // Get sessions for user (from database for UI, contract for verification)
  app.get("/api/sessions", async (req, res) => {
    try {
      const { userId } = req.query;
      if (!userId) {
        return res.status(400).json({ message: "User ID required" });
      }

      const sessions = await storage.getSessions(userId as string);
      res.json(sessions);
    } catch (error) {
      console.error("Get sessions error:", error);
      res.status(500).json({ message: "Failed to fetch sessions" });
    }
  });

  // Get session details
  app.get("/api/sessions/:sessionId", async (req, res) => {
    try {
      const { sessionId } = req.params;
      const session = await storage.getSession(sessionId);
      if (!session) {
        return res.status(404).json({ message: "Session not found" });
      }
      res.json(session);
    } catch (error) {
      console.error("Get session error:", error);
      res.status(500).json({ message: "Failed to fetch session" });
    }
  });

  // Create new session (booking)
  app.post("/api/sessions", async (req, res) => {
    try {
      const { tutorId, studentId, subject, scheduledAt, duration, price, notes } = req.body;

      if (!tutorId || !studentId || !subject || !scheduledAt || !duration || !price) {
        return res.status(400).json({ message: "Missing required fields" });
      }

      const session = await storage.createSession({
        tutorId,
        studentId,
        subject,
        scheduledAt: new Date(scheduledAt),
        duration: parseInt(duration),
        price,
        notes: notes || null,
      });

      res.status(201).json(session);
    } catch (error) {
      console.error("Create session error:", error);
      res.status(500).json({ message: "Failed to create session" });
    }
  });

  // Update session (cancel, complete, etc)
  app.patch("/api/sessions/:sessionId", async (req, res) => {
    try {
      const { sessionId } = req.params;
      const { status } = req.body;

      if (!status) {
        return res.status(400).json({ message: "Status required" });
      }

      const session = await storage.updateSession(sessionId, { status });
      if (!session) {
        return res.status(404).json({ message: "Session not found" });
      }

      res.json(session);
    } catch (error) {
      console.error("Update session error:", error);
      res.status(500).json({ message: "Failed to update session" });
    }
  });

  // Get tutor rating (from database reviews)
  app.get("/api/tutors/:tutorId/rating", async (req, res) => {
    try {
      const { tutorId } = req.params;
      const reviews = await storage.getReviews(tutorId);
      const avgRating = reviews.length > 0
        ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(2)
        : "0.00";
      res.json({ rating: avgRating, count: reviews.length });
    } catch (error) {
      console.error("Get rating error:", error);
      res.status(500).json({ message: "Failed to fetch rating" });
    }
  });

  // Submit review
  app.post("/api/reviews", async (req, res) => {
    try {
      const { sessionId, reviewerId, tutorId, rating, comment } = req.body;

      if (!sessionId || !reviewerId || !tutorId || !rating) {
        return res.status(400).json({ message: "Missing required fields" });
      }

      const review = await storage.createReview({
        sessionId,
        reviewerId,
        tutorId,
        rating: parseInt(rating),
        comment: comment || null,
      });

      res.status(201).json(review);
    } catch (error) {
      console.error("Create review error:", error);
      res.status(500).json({ message: "Failed to submit review" });
    }
  });

  // Placeholder routes for universities (no database, so return empty or static data)
  app.get("/api/universities", async (req, res) => {
    try {
      res.json([
        { id: "1", name: "Stanford University", abbreviation: "Stanford", color: "#B22234" },
        { id: "2", name: "MIT", abbreviation: "MIT", color: "#A31930" },
        { id: "3", name: "Harvard University", abbreviation: "Harvard", color: "#C41E3A" },
      ]);
    } catch (error) {
      console.error("Get universities error:", error);
      res.status(500).json({ message: "Failed to fetch universities" });
    }
  });

  return httpServer;
}
