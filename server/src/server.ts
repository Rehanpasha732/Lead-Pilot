import "dotenv/config";
import express from "express";
import cors from "cors";
import { createServer } from "http";
import router from "./routes";
import {
  errorMiddleware,
  notFoundMiddleware,
} from "./middlewares/error.middleware";
import { dbReady } from "./config/db";
import { initSocket } from "./utils/socket";

const PORT = Number(process.env.PORT || 4000);
const allowedOrigins = (process.env.ALLOWED_ORIGINS || "http://localhost:5173")
  .split(",")
  .map((o) => o.trim());

// Outside production, also accept any localhost/127.0.0.1 port — Vite
// hops to 5174+ when its default port is taken, and that shouldn't
// break the app with a CORS error.
const LOCALHOST_RE = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
const corsOrigin = (
  origin: string | undefined,
  callback: (err: Error | null, allow?: boolean) => void
) => {
  const allowed =
    !origin || // curl / server-to-server / n8n (no Origin header)
    allowedOrigins.includes(origin) ||
    (process.env.NODE_ENV !== "production" && LOCALHOST_RE.test(origin));
  callback(null, allowed);
};

const app = express();
app.use(cors({ origin: corsOrigin }));
app.use(express.json({ limit: "1mb" }));

app.use("/api", router);
app.use(notFoundMiddleware);
app.use(errorMiddleware);

const server = createServer(app);
initSocket(server, corsOrigin);

// Only start listening once the DB is connected, the lead_pilot schema
// exists and every dynamic model is registered.
dbReady
  .then(() => {
    server.listen(PORT, () => {
      console.log(`[server] LeadPilot API running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("[server] failed to connect to the database:", err.message);
    process.exit(1);
  });
