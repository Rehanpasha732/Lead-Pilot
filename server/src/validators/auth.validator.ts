import { validateBody } from "./index";

export const validateSignup = validateBody([
  { field: "email", required: true, type: "string", isEmail: true },
  { field: "password", required: true, type: "string", minLength: 6 },
]);

export const validateLogin = validateBody([
  { field: "email", required: true, type: "string", isEmail: true },
  { field: "password", required: true, type: "string" },
]);
