import { Router } from "express";
import {
  upsertBusiness,
  getMe,
  addFaq,
  deleteFaq,
  toggleAutoSend,
} from "../controllers/business.controller";
import {
  listDocuments,
  getDocument,
  uploadDocument,
  replaceDocument,
  deleteDocument,
} from "../controllers/document.controller";
import {
  validateBusiness,
  validateFaq,
  validateAutoSend,
} from "../validators/business.validator";
import { uploadPdf } from "../middlewares/upload.middleware";

const router = Router();

router.post("/", validateBusiness, upsertBusiness);
router.get("/me", getMe);
router.post("/faqs", validateFaq, addFaq);
router.delete("/faqs/:id", deleteFaq);
router.patch("/auto-send", validateAutoSend, toggleAutoSend);

// Knowledge documents (PDF brochures, price lists, policies…)
router.get("/documents", listDocuments);
router.post("/documents", uploadPdf("file"), uploadDocument);
router.get("/documents/:id", getDocument); // full record — used by preview
router.put("/documents/:id", uploadPdf("file"), replaceDocument);
router.delete("/documents/:id", deleteDocument);

export default router;
