import express, {
  type Request,
  type Response,
  type NextFunction
} from "express";

import cors from "cors";
import "dotenv/config";
import { createServer } from "node:http";

import { pool } from "./db.js";

import authRouter from "./routes/auth.js";
import matchesRouter from "./routes/matches.js";
import deliveriesRouter from "./routes/deliveries.js";

import {
  authenticateToken,
  type AuthenticatedRequest
} from "./middleware/auth.middleware.js";

import { initializeWebSocket } from "./websocket/server.js";

// ==================================
// Application Setup
// ==================================

const app = express();

const PORT = Number(process.env.PORT) || 4000;

const FRONTEND_URL =
  process.env.FRONTEND_URL || "http://localhost:3000";

// ==================================
// Middleware
// ==================================

app.use(cors({
  origin: FRONTEND_URL
}));

app.use(express.json({
  limit: "1mb"
}));

// ==================================
// Authentication Routes
// ==================================

app.use("/api/auth", authRouter);

// Protected User Profile Route
app.get(
  "/api/auth/me",
  authenticateToken,
  (req, res) => {
    const user = (req as AuthenticatedRequest).user;

    res.status(200).json({
      message: "Authentication successful",
      user
    });
  }
);

// ==================================
// Cricket Match Routes
// ==================================

app.use("/api/matches", matchesRouter);

// ==================================
// Cricket Delivery Routes
// ==================================

app.use("/api/matches", deliveriesRouter);

// ==================================
// API Health Check
// ==================================

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    status: "ok"
  });
});

// ==================================
// Database Health Check
// ==================================

app.get("/api/db-health", async (_req, res) => {
  try {
    const result = await pool.query(
      "SELECT NOW() AS database_time"
    );

    res.status(200).json({
      status: "connected",
      database_time: result.rows[0].database_time
    });

  } catch (error) {
    console.error("Database error:", error);

    res.status(500).json({
      status: "error",
      message: "Database connection failed"
    });
  }
});

// ==================================
// 404 Handler
// ==================================

app.use((_req, res) => {
  res.status(404).json({
    message: "API endpoint not found"
  });
});

// ==================================
// Global Error Handler
// ==================================

app.use((
  error: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  console.error("Unhandled server error:", error);

  if (res.headersSent) {
    return;
  }

  res.status(500).json({
    message: "Internal server error"
  });
});

// ==================================
// HTTP + WebSocket Server
// ==================================

const httpServer = createServer(app);

// Initialize WebSocket
initializeWebSocket(httpServer);

// ==================================
// Start Server
// ==================================

httpServer.listen(PORT, () => {
  console.log(
    `Krikbuzz API running at http://localhost:${PORT}`
  );

  console.log(
    `Krikbuzz WebSocket running at ws://localhost:${PORT}/ws`
  );
});