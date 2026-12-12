import type { Server as HttpServer } from "node:http";
import { Server } from "socket.io";
import jwt from "jsonwebtoken";

export function initializeSocket(httpServer: HttpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL || "http://localhost:5173",
      methods: ["GET", "POST"],
    },
  });

  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      const secret = process.env.JWT_SECRET;

      if (!token || !secret) {
        return next(new Error("Authentication required"));
      }

      const payload = jwt.verify(token, secret);

      if (
        typeof payload === "string" ||
        !payload.sub ||
        (payload.role !== "user" && payload.role !== "admin")
      ) {
        return next(new Error("Invalid token"));
      }

      socket.data.userId = payload.sub;
      socket.data.role = payload.role;

      next();
    } catch {
      next(new Error("Invalid or expired token"));
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.data.userId as string;

    socket.join(`user:${userId}`);

    console.log(`Socket connected: ${userId}`);

    socket.emit("connection:ready", {
      success: true,
      message: "Connected to IPL Live",
    });

    socket.on("disconnect", () => {
      console.log(`Socket disconnected: ${userId}`);
    });
  });

  return io;
}
