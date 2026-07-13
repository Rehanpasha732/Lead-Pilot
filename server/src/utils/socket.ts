import { Server as HttpServer } from "http";
import { Server } from "socket.io";
import { DashboardStats } from "../interfaces";

let io: Server | null = null;

type CorsOrigin =
  | string[]
  | ((
      origin: string | undefined,
      callback: (err: Error | null, allow?: boolean) => void
    ) => void);

export function initSocket(server: HttpServer, origin: CorsOrigin): Server {
  io = new Server(server, {
    cors: { origin },
  });

  io.on("connection", (socket) => {
    // Dashboards join their business room for scoped updates.
    socket.on("join", (businessId: string) => {
      if (typeof businessId === "string") socket.join(`business:${businessId}`);
    });
  });

  return io;
}

export function getIO(): Server | null {
  return io;
}

// Live dashboard updates: lead changes + fresh stat counts.
export function emitLeadUpdate(businessId: string, payload: unknown): void {
  io?.to(`business:${businessId}`).emit("lead:update", payload);
}

export function emitStatsUpdate(businessId: string, stats: DashboardStats): void {
  io?.to(`business:${businessId}`).emit("stats:update", stats);
}
