import { validateBody } from "./index";

export const validateInboundLead = validateBody([
  { field: "business_id", required: true, type: "string" },
  { field: "name", required: true, type: "string" },
  {
    field: "channel",
    required: true,
    type: "string",
    enum: ["whatsapp", "website", "instagram"],
  },
  { field: "source", type: "string" },
  { field: "message", required: true, type: "string" },
]);
