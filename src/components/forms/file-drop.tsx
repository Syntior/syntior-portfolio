"use client";

import { useEffect, useId, useRef, useState } from "react";
import { FileText, UploadCloud, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { checkUploads, formatBytes, uploadLimits } from "@/lib/validation";

type FileDropProps = {
  name: string;
  /** Error reported by the server for this field. */
  error?: string;
};

const sameFile = (a: File, b: File) =>
  a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;

/**
 * Drag-and-drop or browse file picker. The chosen files live in a real
 * <input type="file">, so they are sent with the form like any other field;
 * the list beside it is only a view of that input's contents.
 */
export function FileDrop({ name, error }: FileDropProps) {
  const uid = useId();
  const inputId = `${uid}-input`;
  const hintId = `${uid}-hint`;
  const errorId = `${uid}-error`;
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [localError, setLocalError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  const shownError = localError ?? error;

  // React resets the form after a submit, which empties the file input.
  // Clear the list too so it never shows files that will not be sent.
  useEffect(() => {
    const form = inputRef.current?.form;
    if (!form) return;
    const onReset = () => {
      setFiles([]);
      setLocalError(null);
    };
    form.addEventListener("reset", onReset);
    return () => form.removeEventListener("reset", onReset);
  }, []);

  function syncInput(next: File[]) {
    const input = inputRef.current;
    if (!input) return;
    const transfer = new DataTransfer();
    next.forEach((file) => transfer.items.add(file));
    input.files = transfer.files;
  }

  function addFiles(incoming: File[]) {
    const merged = [...files];
    for (const file of incoming) {
      if (!merged.some((existing) => sameFile(existing, file))) merged.push(file);
    }
    const problem = checkUploads(merged);
    if (problem) {
      setLocalError(problem);
      syncInput(files); // keep the previous, valid selection
      return;
    }
    setLocalError(null);
    setFiles(merged);
    syncInput(merged);
  }

  function removeFile(target: File) {
    const next = files.filter((file) => file !== target);
    setLocalError(null);
    setFiles(next);
    syncInput(next);
    inputRef.current?.focus();
  }

  return (
    <div className="space-y-2">
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          addFiles(Array.from(event.dataTransfer.files));
        }}
        className={cn(
          "flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-dashed border-input px-4 py-3.5 text-sm transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50",
          dragging && "border-primary bg-primary/5",
          shownError && "border-destructive",
        )}
      >
        <UploadCloud className="size-5 shrink-0 text-primary" aria-hidden="true" />
        <span>
          Drag and drop or{" "}
          <label
            htmlFor={inputId}
            className="cursor-pointer font-medium text-primary underline-offset-4 hover:underline"
          >
            browse
          </label>{" "}
          to upload your file(s)
        </span>
        <span id={hintId} className="text-xs text-muted-foreground">
          (optional · up to {uploadLimits.maxFiles} files,{" "}
          {formatBytes(uploadLimits.maxTotalBytes)} in total)
        </span>
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          name={name}
          multiple
          accept={uploadLimits.extensions.join(",")}
          aria-label="Attach files"
          aria-describedby={shownError ? `${hintId} ${errorId}` : hintId}
          aria-invalid={shownError ? true : undefined}
          className="sr-only"
          onChange={(event) => {
            // The browser replaces the input's files on every pick; merge the
            // new pick into what was already chosen instead.
            const picked = Array.from(event.currentTarget.files ?? []);
            addFiles(picked);
          }}
        />
      </div>

      {files.length > 0 ? (
        <ul role="list" aria-label="Attached files" className="space-y-1.5">
          {files.map((file) => (
            <li
              key={`${file.name}-${file.size}-${file.lastModified}`}
              className="flex items-center gap-2 rounded-md bg-muted px-3 py-1.5 text-sm"
            >
              <FileText className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate">{file.name}</span>
              <span className="shrink-0 text-xs text-muted-foreground">
                {formatBytes(file.size)}
              </span>
              <button
                type="button"
                onClick={() => removeFile(file)}
                className="grid size-6 shrink-0 place-items-center rounded text-muted-foreground transition-colors hover:bg-background hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                <X className="size-3.5" aria-hidden="true" />
                <span className="sr-only">Remove {file.name}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      {shownError ? (
        <p id={errorId} className="text-sm font-medium text-destructive">
          {shownError}
        </p>
      ) : null}
    </div>
  );
}
