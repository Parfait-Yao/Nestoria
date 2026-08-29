"use client";

import * as React from "react";
import { CloudUpload, Trash2 } from "lucide-react";

import { cn } from "@/lib/utils";

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} o`;
  const units = ["Ko", "Mo", "Go"];
  let value = bytes / 1024;
  let i = 0;
  while (value >= 1024 && i < units.length - 1) {
    value /= 1024;
    i++;
  }
  return `${value.toFixed(value >= 10 ? 0 : 1)} ${units[i]}`;
}

export interface FileDropzoneProps {
  id: string;
  name: string;
  accept?: string;
  multiple?: boolean;
  required?: boolean;
  maxSizeLabel?: string;
  className?: string;
}

/**
 * Drag-and-drop file field: styled dropzone + selected-file list, backed by
 * a real <input type=file> kept in sync via DataTransfer so native form
 * submission (server actions) works unchanged.
 */
export function FileDropzone({ id, name, accept, multiple, required, maxSizeLabel, className }: FileDropzoneProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [files, setFiles] = React.useState<File[]>([]);
  const [dragOver, setDragOver] = React.useState(false);

  function syncInput(next: File[]) {
    const dt = new DataTransfer();
    next.forEach((f) => dt.items.add(f));
    if (inputRef.current) inputRef.current.files = dt.files;
    setFiles(next);
  }

  function addFiles(list: FileList | null) {
    if (!list || list.length === 0) return;
    const incoming = Array.from(list);
    syncInput(multiple ? [...files, ...incoming] : incoming.slice(0, 1));
  }

  function removeFile(index: number) {
    syncInput(files.filter((_, i) => i !== index));
  }

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <input
        ref={inputRef}
        id={id}
        name={name}
        type="file"
        accept={accept}
        multiple={multiple}
        required={required && files.length === 0}
        className="sr-only"
        onChange={(e) => addFiles(e.target.files)}
      />
      <label
        htmlFor={id}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          addFiles(e.dataTransfer.files);
        }}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-border bg-muted/50 px-6 py-8 text-center transition-colors hover:bg-muted",
          dragOver && "border-primary bg-primary/5"
        )}
      >
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-card shadow-soft">
          <CloudUpload className="h-5 w-5 text-muted-foreground" />
        </span>
        <div>
          <p className="text-sm font-medium">
            Déposez vos fichiers ici ou <span className="text-primary underline-offset-2 hover:underline">parcourir</span>
          </p>
          {maxSizeLabel ? <p className="mt-0.5 text-xs text-muted-foreground">{maxSizeLabel}</p> : null}
        </div>
      </label>

      {files.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {files.map((file, i) => (
            <li key={`${file.name}-${file.size}-${i}`} className="flex items-center gap-3 rounded-xl border border-border bg-card p-3 shadow-soft">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted text-[10px] font-bold uppercase text-muted-foreground">
                {file.name.split(".").pop()?.slice(0, 4) || "?"}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{file.name}</p>
                <p className="text-xs text-muted-foreground">{formatBytes(file.size)}</p>
              </div>
              <button
                type="button"
                onClick={() => removeFile(i)}
                aria-label="Retirer"
                className="shrink-0 rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
