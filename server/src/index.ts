import "dotenv/config";

import express from "express";
import cors from "cors";
import helmet from "helmet";
import mongoose from "mongoose";
import { createServer } from "node:http";

import { connectDatabase } from "./config/database.js";

import authRoutes from "./auth/auth.routes.js";
import teamRoutes from "./teams/team.routes.js";
import matchRoutes from "./matches/match.routes.js";
import subscriptionRoutes from "./subscriptions/subscription.routes.js";
import notificationRoutes from "./notifications/notification.routes.js";

import { initializeSocket } from "./sockets/socket.js";
import { startMatchChangeWorker } from "./workers/match-change.worker.js";
import { startTeamChangeWorker } from "./workers/team-change.worker.js";

const app = express();
const httpServer = createServer(app);

app.use(helmet());

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
  }),
);

app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/teams", teamRoutes);
app.use("/api/matches", matchRoutes);
app.use("/api/subscriptions", subscriptionRoutes);
app.use("/api/notifications", notificationRoutes);

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "IPL Live API is running",
    database:
      mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    timestamp: new Date().toISOString(),
  });
});

const io = initializeSocket(httpServer);
app.locals.io = io;

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  await connectDatabase();

  void startTeamChangeWorker(io);
  void startMatchChangeWorker(io);

  httpServer.listen(PORT, () => {
    console.log(`IPL Live API running on port ${PORT}`);
  });
}

startServer().catch((error) => {
  console.error("Server startup failed:", error);
  process.exit(1);
});
