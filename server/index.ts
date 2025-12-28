import "dotenv/config";
import express from "express";
import cors from "cors";
import { createServer } from "http";

const app = express();
app.use(cors({
  origin: (origin, callback) => {
    // Allow all localhost ports in development
    if (!origin || origin.includes('localhost') || origin.includes('127.0.0.1')) {
      return callback(null, true);
    }
    callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
  allowedHeaders: ["Content-Type", "Authorization", "Accept", "Origin", "X-Requested-With"]
}));
const httpServer = createServer(app);
const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3000;
const HOST = "127.0.0.1"; // Use localhost instead of 0.0.0.0

// Basic middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.get("/", (req, res) => {
    res.json({
        message: "BlockDAG-Edu API",
        status: "running",
        host: HOST,
        port: PORT
    });
});

app.get("/api/health", (req, res) => {
    res.json({
        status: "healthy",
        timestamp: new Date().toISOString()
    });
});

// Mock endpoints
app.get("/api/tutors", (req, res) => {
    res.json([
        { id: 1, name: "Math Expert", subject: "Mathematics" },
        { id: 2, name: "Science Guru", subject: "Physics" }
    ]);
});

// Start server on specific host

// ====================
// AUTHENTICATION ROUTES
// ====================

app.post("/api/auth/register", async (req, res) => {
  try {
    console.log("📝 Registration attempt:", req.body);
    
    // Mock registration
    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: {
        user: {
          id: Date.now(),
          email: req.body.email || "user@example.com",
          name: req.body.name || "New User",
          role: "student",
          createdAt: new Date().toISOString()
        },
        token: "mock-jwt-register-" + Date.now()
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Registration failed",
      error: error.message
    });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    console.log("🔐 Login attempt:", req.body);
    
    // Mock login - always successful for development
    res.json({
      success: true,
      message: "Login successful",
      data: {
        user: {
          id: 1,
          email: req.body.email || "test@example.com",
          name: "Test User",
          role: "student",
          avatar: null
        },
        token: "mock-jwt-token-1234567890",
        expiresIn: 3600
      }
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      message: "Login failed",
      error: "Invalid credentials"
    });
  }
});

app.get("/api/auth/me", (req, res) => {
  // Mock user data
  res.json({
    success: true,
    data: {
      user: {
        id: 1,
        email: "test@example.com",
        name: "Test User",
        role: "student",
        walletAddress: "0x1234567890123456789012345678901234567890",
        balance: "100.00"
      }
    }
  });
});

app.post("/api/auth/logout", (req, res) => {
  res.json({
    success: true,
    message: "Logged out successfully"
  });
});

// ====================
// USER PROFILE ROUTES
// ====================

app.get("/api/users/:id", (req, res) => {
  res.json({
    success: true,
    data: {
      user: {
        id: req.params.id,
        email: "user@example.com",
        name: "Example User",
        role: "student",
        joined: "2024-01-01"
      }
    }
  });
});

app.put("/api/users/:id/profile", (req, res) => {
  res.json({
    success: true,
    message: "Profile updated successfully",
    data: req.body
  });
});

// Start server

// ====================
// MISSING ENDPOINTS
// ====================

// Universities endpoint
app.get("/api/universities", (req, res) => {
  res.json([
    { id: 1, name: "Harvard University", location: "Cambridge, MA" },
    { id: 2, name: "Stanford University", location: "Stanford, CA" },
    { id: 3, name: "MIT", location: "Cambridge, MA" },
    { id: 4, name: "University of Oxford", location: "Oxford, UK" }
  ]);
});

// Tutors endpoints
app.get("/api/tutors", (req, res) => {
  res.json([
    {
      id: 1,
      name: "Dr. Smith",
      subject: "Mathematics",
      rate: 50,
      rating: 4.8,
      university: "Harvard University",
      experience: "5 years"
    },
    {
      id: 2,
      name: "Prof. Johnson",
      subject: "Physics",
      rate: 60,
      rating: 4.9,
      university: "MIT",
      experience: "8 years"
    },
    {
      id: 3,
      name: "Ms. Williams",
      subject: "Computer Science",
      rate: 55,
      rating: 4.7,
      university: "Stanford University",
      experience: "3 years"
    }
  ]);
});

app.get("/api/tutors/recommended", (req, res) => {
  const userId = req.query.userId;
  console.log(`Recommended tutors for user: ${userId}`);
  
  res.json([
    {
      id: 1,
      name: "Top Rated Tutor",
      subject: "Mathematics",
      rate: 45,
      rating: 5.0,
      university: "Harvard University"
    },
    {
      id: 2,
      name: "Budget Friendly",
      subject: "Physics",
      rate: 35,
      rating: 4.5,
      university: "State University"
    }
  ]);
});

// Sessions endpoints
app.get("/api/sessions", (req, res) => {
  const userId = req.query.userId;
  console.log(`Sessions for user: ${userId}`);
  
  res.json([
    {
      id: 1,
      tutorName: "Dr. Smith",
      subject: "Mathematics",
      date: "2024-01-15",
      duration: 60,
      status: "completed",
      amount: 50
    },
    {
      id: 2,
      tutorName: "Prof. Johnson",
      subject: "Physics",
      date: "2024-01-20",
      duration: 90,
      status: "upcoming",
      amount: 90
    }
  ]);
});

// Reviews endpoint
app.get("/api/reviews", (req, res) => {
  res.json([
    {
      id: 1,
      studentName: "yusstyle  richboy",
      rating: 5,
      comment: "Excellent tutor! Very patient.",
      date: "2024-01-10"
    },
    {
      id: 2,
      studentName: "Jane Smith",
      rating: 4,
      comment: "Good explanation of concepts.",
      date: "2024-01-05"
    }
  ]);
});

// Messages endpoint
app.get("/api/messages", (req, res) => {
  res.json([
    {
      id: 1,
      sender: "Tutor",
      message: "Hello, when would you like to schedule our session?",
      timestamp: "2024-01-15 10:30:00",
      isRead: true
    },
    {
      id: 2,
      sender: "Student",
      message: "How about tomorrow at 2 PM?",
      timestamp: "2024-01-15 11:15:00",
      isRead: true
    }
  ]);
});

app.get("/api/messages/session", (req, res) => {
  res.json({
    sessionId: 123,
    messages: [
      { id: 1, sender: "Tutor", text: "Let's start with calculus", time: "10:00 AM" },
      { id: 2, sender: "Student", text: "OK, I'm ready", time: "10:01 AM" }
    ]
  });
});

// Start server
httpServer.listen(PORT, HOST, () => {
    console.log(`
╔══════════════════════════════════════════╗
║     🎉 SERVER STARTED SUCCESSFULLY!     ║
╠══════════════════════════════════════════╣
║  🌐 URL: http://${HOST}:${PORT}            ║
║  🔗 API: http://${HOST}:${PORT}/api/health  ║
║  📁 Mode: Development (Mock Data)       ║
╚══════════════════════════════════════════╝
    `);
});

// Error handling
httpServer.on("error", (error: any) => {
    console.error("Server error:", error.message);
    
    if (error.code === "EADDRINUSE") {
        console.log(`Trying port ${PORT + 1}...`);
        
// ====================
// AUTHENTICATION ROUTES
// ====================

app.post("/api/auth/register", async (req, res) => {
  try {
    console.log("📝 Registration attempt:", req.body);
    
    // Mock registration
    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: {
        user: {
          id: Date.now(),
          email: req.body.email || "user@example.com",
          name: req.body.name || "New User",
          role: "student",
          createdAt: new Date().toISOString()
        },
        token: "mock-jwt-register-" + Date.now()
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Registration failed",
      error: error.message
    });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    console.log("🔐 Login attempt:", req.body);
    
    // Mock login - always successful for development
    res.json({
      success: true,
      message: "Login successful",
      data: {
        user: {
          id: 1,
          email: req.body.email || "test@example.com",
          name: "Test User",
          role: "student",
          avatar: null
        },
        token: "mock-jwt-token-1234567890",
        expiresIn: 3600
      }
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      message: "Login failed",
      error: "Invalid credentials"
    });
  }
});

app.get("/api/auth/me", (req, res) => {
  // Mock user data
  res.json({
    success: true,
    data: {
      user: {
        id: 1,
        email: "test@example.com",
        name: "Test User",
        role: "student",
        walletAddress: "0x1234567890123456789012345678901234567890",
        balance: "100.00"
      }
    }
  });
});

app.post("/api/auth/logout", (req, res) => {
  res.json({
    success: true,
    message: "Logged out successfully"
  });
});

// ====================
// USER PROFILE ROUTES
// ====================

app.get("/api/users/:id", (req, res) => {
  res.json({
    success: true,
    data: {
      user: {
        id: req.params.id,
        email: "user@example.com",
        name: "Example User",
        role: "student",
        joined: "2024-01-01"
      }
    }
  });
});

app.put("/api/users/:id/profile", (req, res) => {
  res.json({
    success: true,
    message: "Profile updated successfully",
    data: req.body
  });
});

// Start server

// ====================
// MISSING ENDPOINTS
// ====================

// Universities endpoint
app.get("/api/universities", (req, res) => {
  res.json([
    { id: 1, name: "Harvard University", location: "Cambridge, MA" },
    { id: 2, name: "Stanford University", location: "Stanford, CA" },
    { id: 3, name: "MIT", location: "Cambridge, MA" },
    { id: 4, name: "University of Oxford", location: "Oxford, UK" }
  ]);
});

// Tutors endpoints
app.get("/api/tutors", (req, res) => {
  res.json([
    {
      id: 1,
      name: "Dr. Smith",
      subject: "Mathematics",
      rate: 50,
      rating: 4.8,
      university: "Harvard University",
      experience: "5 years"
    },
    {
      id: 2,
      name: "Prof. Johnson",
      subject: "Physics",
      rate: 60,
      rating: 4.9,
      university: "MIT",
      experience: "8 years"
    },
    {
      id: 3,
      name: "Ms. Williams",
      subject: "Computer Science",
      rate: 55,
      rating: 4.7,
      university: "Stanford University",
      experience: "3 years"
    }
  ]);
});

app.get("/api/tutors/recommended", (req, res) => {
  const userId = req.query.userId;
  console.log(`Recommended tutors for user: ${userId}`);
  
  res.json([
    {
      id: 1,
      name: "Top Rated Tutor",
      subject: "Mathematics",
      rate: 45,
      rating: 5.0,
      university: "Harvard University"
    },
    {
      id: 2,
      name: "Budget Friendly",
      subject: "Physics",
      rate: 35,
      rating: 4.5,
      university: "State University"
    }
  ]);
});

// Sessions endpoints
app.get("/api/sessions", (req, res) => {
  const userId = req.query.userId;
  console.log(`Sessions for user: ${userId}`);
  
  res.json([
    {
      id: 1,
      tutorName: "Dr. Smith",
      subject: "Mathematics",
      date: "2024-01-15",
      duration: 60,
      status: "completed",
      amount: 50
    },
    {
      id: 2,
      tutorName: "Prof. Johnson",
      subject: "Physics",
      date: "2024-01-20",
      duration: 90,
      status: "upcoming",
      amount: 90
    }
  ]);
});

// Reviews endpoint
app.get("/api/reviews", (req, res) => {
  res.json([
    {
      id: 1,
      studentName: "yusstyle  richboy",
      rating: 5,
      comment: "Excellent tutor! Very patient.",
      date: "2024-01-10"
    },
    {
      id: 2,
      studentName: "Jane Smith",
      rating: 4,
      comment: "Good explanation of concepts.",
      date: "2024-01-05"
    }
  ]);
});

// Messages endpoint
app.get("/api/messages", (req, res) => {
  res.json([
    {
      id: 1,
      sender: "Tutor",
      message: "Hello, when would you like to schedule our session?",
      timestamp: "2024-01-15 10:30:00",
      isRead: true
    },
    {
      id: 2,
      sender: "Student",
      message: "How about tomorrow at 2 PM?",
      timestamp: "2024-01-15 11:15:00",
      isRead: true
    }
  ]);
});

app.get("/api/messages/session", (req, res) => {
  res.json({
    sessionId: 123,
    messages: [
      { id: 1, sender: "Tutor", text: "Let's start with calculus", time: "10:00 AM" },
      { id: 2, sender: "Student", text: "OK, I'm ready", time: "10:01 AM" }
    ]
  });
});

// Start server
httpServer.listen(PORT + 1, HOST);
    }
});







