import { Response, NextFunction } from "express";
import { AuthRequest } from "../interfaces";
import ApiError from "../utils/ApiError";
import { verifyToken } from "../services/auth.service";

// Expects "Authorization: Bearer <token>". On success the decoded
// payload lands on req.user (typed via AuthRequest) for controllers
// to scope data with req.user.id.
export function authMiddleware(
  req: AuthRequest,
  _res: Response,
  next: NextFunction
): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return next(ApiError.unauthorized("No token provided"));
  }

  try {
    const payload = verifyToken(header.slice(7));
    req.user = { id: payload.id, email: payload.email };
    next();
  } catch (err) {
    // Configuration errors (e.g. missing JWT_SECRET) surface as-is;
    // anything else is a bad/expired token.
    if (err instanceof ApiError) return next(err);
    next(ApiError.unauthorized("Invalid or expired token"));
  }
}
