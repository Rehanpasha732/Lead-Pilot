import { PDFParse } from "pdf-parse";
import ApiError from "../utils/ApiError";

// Cap what we store per document: prompts have a token budget, and a
// brochure's first pages carry the useful facts (services, prices).
const MAX_CHARS = 20_000;

export interface ExtractedPdf {
  text: string;
  pages: number;
}

export async function extractPdfText(buffer: Buffer): Promise<ExtractedPdf> {
  let parser: PDFParse | null = null;
  try {
    parser = new PDFParse({ data: new Uint8Array(buffer) });
    const result = await parser.getText();

    const text = result.text
      .replace(/[ \t]+/g, " ")
      .replace(/\n{3,}/g, "\n\n")
      .trim();

    if (!text) {
      throw ApiError.badRequest(
        "We couldn't read any text from this PDF — it may be a scanned image."
      );
    }

    return { text: text.slice(0, MAX_CHARS), pages: result.total };
  } catch (err) {
    if (err instanceof ApiError) throw err;
    console.error("[pdf] extraction failed:", (err as Error).message);
    throw ApiError.badRequest("This PDF couldn't be read — please try another file.");
  } finally {
    await parser?.destroy().catch(() => undefined);
  }
}
