import { useEffect } from "react";
import { X, FileText } from "lucide-react";
import { PageLoader, ErrorState } from "./states.jsx";
import { formatFileSize } from "../lib/mappers.js";

/**
 * Shows what the AI actually reads from a document — the extracted text,
 * fetched from the database. The original PDF isn't stored, so this text
 * IS the document from the app's point of view.
 */
export function DocumentPreview({ document: doc, loading, error, onClose }) {
  // Escape closes, and the page behind must not scroll.
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const previous = window.document.body.style.overflow;
    window.document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      window.document.body.style.overflow = previous;
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/50" onClick={onClose} />

      <div className="relative flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-start gap-3 border-b border-slate-200 px-5 py-4">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600">
            <FileText size={16} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-900">
              {doc?.filename ?? "Document"}
            </p>
            <p className="text-xs text-slate-500">
              {doc
                ? `${doc.page_count ?? "?"} pages · ${formatFileSize(doc.size_bytes)} · the AI reads the text below`
                : "Loading…"}
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            aria-label="Close preview"
          >
            <X size={17} />
          </button>
        </div>

        <div className="scroll-thin flex-1 overflow-y-auto px-5 py-4">
          {loading ? (
            <PageLoader label="Loading document…" />
          ) : error ? (
            <ErrorState message={error} />
          ) : (
            <pre className="whitespace-pre-wrap break-words font-sans text-sm leading-relaxed text-slate-700">
              {doc?.content_text?.trim() || "This document has no readable text."}
            </pre>
          )}
        </div>
      </div>
    </div>
  );
}
