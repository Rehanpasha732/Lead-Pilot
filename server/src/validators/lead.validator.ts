import { validateBody } from "./index";

export const validateStatus = validateBody([
  {
    field: "status",
    required: true,
    type: "string",
    enum: ["needs_approval", "replied", "meeting_booked", "closed"],
  },
]);
