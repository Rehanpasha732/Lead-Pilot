import bcrypt from "bcryptjs";
import jwt, { SignOptions } from "jsonwebtoken";
import { TokenPayload } from "../interfaces";
import ApiError from "../utils/ApiError";

const SALT_ROUNDS = 10;

// The secret is read at call time (not module load) so dotenv has
// always run first. Missing secret is a configuration error — fail
// loudly instead of signing with a guessable fallback.
function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new ApiError(
      500,
      "JWT_SECRET is not configured — set it in the environment"
    );
  }
  return secret;
}

export function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, SALT_ROUNDS);
}

export function comparePassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

export function generateToken(user: { id: string; email: string }): string {
  const payload: TokenPayload = { id: user.id, email: user.email };
  return jwt.sign(payload, getJwtSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  } as SignOptions);
}

// Returns the decoded payload; throws (TokenExpiredError /
// JsonWebTokenError) on an invalid or expired token.
export function verifyToken(token: string): TokenPayload {
  return jwt.verify(token, getJwtSecret()) as TokenPayload;
}
