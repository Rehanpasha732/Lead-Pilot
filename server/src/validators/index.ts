import { Request, Response, NextFunction, RequestHandler } from "express";
import ApiError from "../utils/ApiError";

// Tiny declarative validator: checks presence, type and allowed values
// of body fields before the controller runs.
export interface FieldRule {
  field: string;
  required?: boolean;
  type?: "string" | "boolean" | "number" | "array";
  enum?: readonly string[];
  minLength?: number;
  isEmail?: boolean;
  isDate?: boolean;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateBody(rules: FieldRule[]): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction) => {
    const body = req.body ?? {};

    for (const rule of rules) {
      const value = body[rule.field];
      const missing = value === undefined || value === null || value === "";

      if (missing) {
        if (rule.required) {
          return next(ApiError.badRequest(`"${rule.field}" is required`));
        }
        continue;
      }
      if (rule.type) {
        const ok =
          rule.type === "array" ? Array.isArray(value) : typeof value === rule.type;
        if (!ok) {
          return next(
            ApiError.badRequest(`"${rule.field}" must be a ${rule.type}`)
          );
        }
      }
      if (rule.enum && !rule.enum.includes(value)) {
        return next(
          ApiError.badRequest(
            `"${rule.field}" must be one of: ${rule.enum.join(", ")}`
          )
        );
      }
      if (rule.minLength && String(value).length < rule.minLength) {
        return next(
          ApiError.badRequest(
            `"${rule.field}" must be at least ${rule.minLength} characters`
          )
        );
      }
      if (rule.isEmail && !EMAIL_RE.test(String(value))) {
        return next(ApiError.badRequest(`"${rule.field}" must be a valid email`));
      }
      if (rule.isDate && Number.isNaN(Date.parse(String(value)))) {
        return next(
          ApiError.badRequest(`"${rule.field}" must be a valid date/time`)
        );
      }
    }
    next();
  };
}
