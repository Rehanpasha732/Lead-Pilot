import { validateBody } from "./index";

export const validateBooking = validateBody([
  { field: "lead_id", required: true, type: "string" },
  { field: "slot_time", required: true, type: "string", isDate: true },
]);
