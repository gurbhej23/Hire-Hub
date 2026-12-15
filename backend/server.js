import express from "express";
import dotenv from "dotenv";
import http from "http";
import cors from "cors";
import connectDB from "./config/db.js";
import Job from "./models/Job.js";
import User from "./models/User.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import jobRoutes from "./routes/jobRoutes.js";
import messageRoutes from "./routes/messageRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import { initSockets } from "./socket/index.js";

dotenv.config({ path: ".env.local" });
dotenv.config({ path: ".env" });
const app = express();
const server = http.createServer(app);
const allowedOrigins = new Set(
  [
    "http://localhost:3000",
    "http://localhost:5173",
    "http://localhost:5174",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:5174",
    "http://192.168.29.41:3000",
    "https://hire-hub-blush.vercel.app",
    "https://hire-hub-e11k.onrender.com",
  ].filter(Boolean)
);

const isLocalDevOrigin = (origin) =>
  /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin);

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.has(origin) || isLocalDevOrigin(origin)) {
      return callback(null, true);
    }

    return callback(new Error("Not allowed by CORS"));
  },
  credentials: true,
};

app.use(cors(corsOptions));
app.options(/.*/, cors(corsOptions));
app.use(express.json({ limit: "15mb" }));

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/notifications", notificationRoutes);

const io = initSockets(server);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  await Promise.all([User.syncIndexes(), Job.syncIndexes()]);
  server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
};

startServer();
