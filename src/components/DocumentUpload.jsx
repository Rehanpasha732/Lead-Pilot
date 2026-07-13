import { useRef, useState } from "react";
import {
  Upload,
  FileText,
  Trash2,
  Check,
  Loader2,
  Eye,
  RefreshCw,
} from "lucide-react";
import { Label } from "./ui.jsx";
import { InlineError } from "./states.jsx";
import { formatFileSize } from "../lib/mappers.js";

const MAX_BYTES = 10 * 1024 * 1024;

/**
 * Drag-and-drop PDF picker used in onboarding and settings.
 *
 * The parent owns the list and decides what a "document" is:
 * - settings passes saved records (with an id) and uploads immediately
 * - onboarding passes pending File objects and uploads after the
 *   business is created
 * Each item only needs { key, name, size, uploading?, saved? }.
 */
export function DocumentUpload({
  items,
  onAdd,
  onRemove,
  onView,
  onReplace,
  busy,
}) {
  const inputRef = useRef(null);
  const replaceRef = useRef(null);
  const [replacing, setReplacing] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");

  const accept = (fileList) => {
    setError("");
    const files = Array.from(fileList ?? []);
    for (const file of files) {
      if (file.type !== "application/pdf") {
        setError(`"${file.name}" isn't a PDF — only PDF files can be added.`);
        continue;
      }
      if (file.size > MAX_BYTES) {
        setError(`"${file.name}" is larger than 10 MB.`);
        continue;
      }
      onAdd(file);
    }
  };

  return (
    <div>
      <Label hint="Upload brochures, price lists or policy documents — we read the text out of them so the AI can answer from it.">
        Documents (optional)
      </Label>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          accept(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-8 text-center transition-colors ${
          dragging
            ? "border-blue-500 bg-blue-50"
            : "border-slate-300 bg-slate-50/60 hover:border-slate-400 hover:bg-slate-50"
        }`}
      >
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-white text-slate-500 border border-slate-200">
          <Upload size={17} />
        </span>
        <p className="mt-3 text-sm font-medium text-slate-700">
          Drop a PDF here, or click to choose
        </p>
        <p className="mt-1 text-xs text-slate-500">PDF only · up to 10 MB each</p>
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          multiple
          className="hidden"
          onChange={(e) => {
            accept(e.target.files);
            e.target.value = ""; // allow re-picking the same file
          }}
        />
      </div>

      {error && (
        <div className="mt-2">
          <InlineError>{error}</InlineError>
        </div>
      )}

      {items.length > 0 && (
        <ul className="mt-3 space-y-2">
          {items.map((doc) => (
            <li
              key={doc.key}
              className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2.5"
            >
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600">
                <FileText size={16} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-slate-800">
                  {doc.name}
                </p>
                <p className="text-xs text-slate-500">
                  {formatFileSize(doc.size)}
                  {doc.pages ? ` · ${doc.pages} pages` : ""}
                </p>
              </div>
              {doc.uploading ? (
                <Loader2 size={16} className="animate-spin text-slate-400" />
              ) : !doc.saved ? (
                <span className="text-xs text-slate-400">Ready</span>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600">
                  <Check size={13} /> Added
                </span>
              )}

              {/* Saved documents can be previewed and swapped for a new file */}
              {doc.saved && onView && (
                <button
                  type="button"
                  onClick={() => onView(doc)}
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-blue-600 cursor-pointer"
                  aria-label={`Preview ${doc.name}`}
                  title="Preview"
                >
                  <Eye size={15} />
                </button>
              )}
              {doc.saved && onReplace && (
                <button
                  type="button"
                  onClick={() => {
                    setReplacing(doc);
                    replaceRef.current?.click();
                  }}
                  disabled={busy}
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-blue-600 cursor-pointer disabled:opacity-40 disabled:pointer-events-none"
                  aria-label={`Replace ${doc.name}`}
                  title="Replace"
                >
                  <RefreshCw size={15} />
                </button>
              )}
              <button
                type="button"
                onClick={() => onRemove(doc)}
                disabled={busy || doc.uploading}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-red-600 cursor-pointer disabled:opacity-40 disabled:pointer-events-none"
                aria-label={`Remove ${doc.name}`}
                title="Delete"
              >
                <Trash2 size={15} />
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* Hidden picker shared by every row's replace button */}
      <input
        ref={replaceRef}
        type="file"
        accept="application/pdf"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file || !replacing) return;
          if (file.type !== "application/pdf") {
            setError(`"${file.name}" isn't a PDF.`);
            return;
          }
          if (file.size > MAX_BYTES) {
            setError(`"${file.name}" is larger than 10 MB.`);
            return;
          }
          setError("");
          onReplace(replacing, file);
          setReplacing(null);
        }}
      />
    </div>
  );
}
