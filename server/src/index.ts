import "dotenv/config";

import express from "express";
import cors from "cors";
import helmet from "helmet";
import mongoose from "mongoose";
import { createServer } from "node:http";
import { connectDatabase } from "./config/database.js";
import authRoutes from "./auth/auth.routes.js";
import teamRoutes from "./teams/team.routes.js";
import subscriptionRoutes from "./subscriptions/subscription.routes.js";

const app = express();

app.use(helmet());

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
  }),
);

app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/teams", teamRoutes);
app.use("/api/subscriptions", subscriptionRoutes);

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "IPL Live API is running",
    database:
      mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    timestamp: new Date().toISOString(),
  });
});

const httpServer = createServer(app);

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  await connectDatabase();

  httpServer.listen(PORT, () => {
    console.log(`IPL Live API running on port ${PORT}`);
  });
}

startServer().catch((error) => {
  console.error("Server startup failed:", error);
  process.exit(1);
});
