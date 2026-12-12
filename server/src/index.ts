import express from "express";
import cors from "cors";
import helmet from "helmet";
import { createServer } from "node:http";

const app = express();

app.use(helmet());

app.use(
  cors({
    origin: "http://localhost:5173",
  }),
);

app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "IPL Live API is running",
    timestamp: new Date().toISOString(),
  });
});

const httpServer = createServer(app);

const PORT = Number(process.env.PORT) || 5000;

httpServer.listen(PORT, () => {
  console.log(`IPL Live API running at http://localhost:${PORT}`);
});
