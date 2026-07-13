import { Response } from "express";
import { models } from "../dynamicModels";
import { AuthRequest } from "../interfaces";
import ApiError from "../utils/ApiError";
import ApiResponse from "../utils/ApiResponse";
import asyncHandler from "../utils/asyncHandler";
import { getBusinessForUser } from "../services/lead.service";
import { extractPdfText } from "../services/document.service";

/* eslint-disable @typescript-eslint/no-explicit-any */

// Keeps one business from filling the knowledge base on its own —
// sized for a small business today, raise it when plans demand more.
const MAX_DOCUMENTS = 10;

// The extracted text can be long — list views never need it.
const LIST_ATTRIBUTES = [
  "id",
  "business_id",
  "filename",
  "mime_type",
  "size_bytes",
  "page_count",
  "created_at",
  "updated_at",
];

// Loads a document and proves it belongs to the requesting user.
async function getOwnedDocument(userId: string, documentId: string) {
  const business = await getBusinessForUser(userId);
  const document: any = await models.documents.findOne({
    where: { id: documentId, business_id: business.id },
  });
  if (!document) throw ApiError.notFound("Document not found");
  return { business, document };
}

export const listDocuments = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const business = await getBusinessForUser(req.user!.id);
    const documents = await models.documents.findAll({
      where: { business_id: business.id },
      attributes: LIST_ATTRIBUTES,
      order: [["created_at", "DESC"]],
    });
    res.json(new ApiResponse(200, documents));
  }
);

// Full record including the extracted text — powers the preview.
export const getDocument = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const { document } = await getOwnedDocument(req.user!.id, req.params.id);
    res.json(new ApiResponse(200, document));
  }
);

// Upload a PDF: its text is extracted and stored; the file itself is not
// kept — the text is all the AI (and the preview) needs.
export const uploadDocument = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    if (!req.file) throw ApiError.badRequest("No PDF file was uploaded");

    const business = await getBusinessForUser(req.user!.id);

    const count = await models.documents.count({
      where: { business_id: business.id },
    });
    if (count >= MAX_DOCUMENTS) {
      throw ApiError.badRequest(
        `You can keep up to ${MAX_DOCUMENTS} documents — remove one to add another.`
      );
    }

    const { text, pages } = await extractPdfText(req.file.buffer);

    const document: any = await models.documents.create({
      business_id: business.id,
      filename: req.file.originalname,
      mime_type: req.file.mimetype,
      size_bytes: req.file.size,
      content_text: text,
      page_count: pages,
    });

    const { content_text, ...meta } = document.get({ plain: true });
    res.status(201).json(new ApiResponse(201, meta, "Document added"));
  }
);

// Replace a document with a newer PDF (keeps its place in the list).
export const replaceDocument = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    if (!req.file) throw ApiError.badRequest("No PDF file was uploaded");

    const { document } = await getOwnedDocument(req.user!.id, req.params.id);
    const { text, pages } = await extractPdfText(req.file.buffer);

    await document.update({
      filename: req.file.originalname,
      mime_type: req.file.mimetype,
      size_bytes: req.file.size,
      content_text: text,
      page_count: pages,
    });

    const { content_text, ...meta } = document.get({ plain: true });
    res.json(new ApiResponse(200, meta, "Document replaced"));
  }
);

export const deleteDocument = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const { document } = await getOwnedDocument(req.user!.id, req.params.id);
    await document.destroy();
    res.json(new ApiResponse(200, { id: req.params.id }, "Document removed"));
  }
);
