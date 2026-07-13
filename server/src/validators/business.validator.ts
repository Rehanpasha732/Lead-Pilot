import { validateBody } from "./index";

export const validateBusiness = validateBody([
  { field: "name", required: true, type: "string" },
  {
    field: "type",
    type: "string",
    enum: ["real_estate", "clinic", "gym", "salon", "other"],
  },
  { field: "services", type: "string" },
  {
    field: "reply_tone",
    type: "string",
    enum: ["friendly", "formal", "short_direct"],
  },
  { field: "reply_rules", type: "string" },
]);

export const validateFaq = validateBody([
  { field: "question", required: true, type: "string" },
  { field: "answer", required: true, type: "string" },
]);

export const validateAutoSend = validateBody([
  { field: "auto_send", type: "boolean" },
]);
