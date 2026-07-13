import multer from "multer";
import { Request, Response, NextFunction, RequestHandler } from "express";
import ApiError from "../utils/ApiError";

const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

// PDFs are parsed to text immediately and only the text is kept, so the
// file never touches disk.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_BYTES, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype !== "application/pdf") {
      return cb(ApiError.badRequest("Only PDF files can be uploaded"));
    }
    cb(null, true);
  },
});

// Wraps multer so its own errors (size limit etc.) exit through the
// central error handler as clean ApiErrors.
export function uploadPdf(field = "file"): RequestHandler {
  const handler = upload.single(field);
  return (req: Request, res: Response, next: NextFunction) => {
    handler(req, res, (err: unknown) => {
      if (!err) return next();
      if (err instanceof multer.MulterError) {
        return next(
          ApiError.badRequest(
            err.code === "LIMIT_FILE_SIZE"
              ? "That file is too large — the limit is 10 MB"
              : `Upload failed: ${err.message}`
          )
        );
      }
      next(err);
    });
  };
}
