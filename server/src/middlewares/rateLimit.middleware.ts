import { Request, Response, NextFunction, RequestHandler } from "express";
import ApiError from "../utils/ApiError";

interface Bucket {
  count: number;
  resetAt: number;
}

// Small in-memory fixed-window limiter — enough for a single instance.
// Swap for a Redis-backed limiter when scaling horizontally.
export function rateLimit(max = 60, windowMs = 60_000): RequestHandler {
  const buckets = new Map<string, Bucket>();

  return (req: Request, _res: Response, next: NextFunction) => {
    const key = req.ip || "unknown";
    const now = Date.now();
    const bucket = buckets.get(key);

    if (!bucket || bucket.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    bucket.count += 1;
    if (bucket.count > max) {
      return next(new ApiError(429, "Too many requests, slow down"));
    }
    next();
  };
}
