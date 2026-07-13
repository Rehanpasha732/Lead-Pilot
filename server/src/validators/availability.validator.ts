import { validateBody } from "./index";

export const validateAvailability = validateBody([
  { field: "calendar_connected", type: "boolean" },
  { field: "work_days", type: "array" },
  { field: "day_start", type: "string" },
  { field: "day_end", type: "string" },
  { field: "slot_minutes", type: "number" },
]);
