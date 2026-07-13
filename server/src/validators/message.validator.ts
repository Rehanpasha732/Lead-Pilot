import { validateBody } from "./index";

export const validateEdit = validateBody([
  { field: "body", required: true, type: "string" },
]);
