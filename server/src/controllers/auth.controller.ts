import { Request, Response } from "express";
import { models } from "../dynamicModels";
import { AuthRequest } from "../interfaces";
import ApiError from "../utils/ApiError";
import ApiResponse from "../utils/ApiResponse";
import asyncHandler from "../utils/asyncHandler";
import {
  hashPassword,
  comparePassword,
  generateToken,
} from "../services/auth.service";

/* eslint-disable @typescript-eslint/no-explicit-any */

const publicUser = (user: any) => ({ id: user.id, email: user.email });

export const signup = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body as { email: string; password: string };

  const existing = await models.users.findOne({ where: { email } });
  if (existing) {
    throw ApiError.badRequest("An account with this email already exists");
  }

  const password_hash = await hashPassword(password);
  const user: any = await models.users.create({ email, password_hash });

  const token = generateToken(user);
  res
    .status(201)
    .json(
      new ApiResponse(
        201,
        { token, user: publicUser(user) },
        "Account created"
      )
    );
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body as { email: string; password: string };

  const user: any = await models.users.findOne({ where: { email } });
  if (!user || !(await comparePassword(password, user.password_hash))) {
    throw ApiError.unauthorized("Invalid email or password");
  }

  const token = generateToken(user);
  res.json(
    new ApiResponse(200, { token, user: publicUser(user) }, "Logged in")
  );
});

// Fresh lookup (not just the token payload) so a deleted account can't
// keep using an otherwise-valid token.
export const me = asyncHandler(async (req: AuthRequest, res: Response) => {
  const user = await models.users.findByPk(req.user!.id, {
    attributes: { exclude: ["password_hash"] },
  });
  if (!user) throw ApiError.unauthorized("This account no longer exists");

  res.json(new ApiResponse(200, user));
});
