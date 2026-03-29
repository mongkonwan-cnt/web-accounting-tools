"use client";

import { useState, useRef } from "react";
import { GitMerge, Upload, X, GripVertical, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

type PdfFile = {
  id: string;
  name: string;
  size: number;
};

export default function PdfMergePage() {
  const [files, setFiles] = useState<PdfFile[]>([]);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function formatFileSize(bytes: number) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  function addFiles(incoming: FileList | null) {
    if (!incoming) return;
    const pdfFiles = Array.from(incoming)
      .filter((file) => file.type === "application/pdf")
      .map((file) => ({
        id: `${file.name}-${Date.now()}-${Math.random()}`,
        name: file.name,
        size: file.size,
      }));
    setFiles((prev) => [...prev, ...pdfFiles]);
  }

  function removeFile(id: string) {
    setFiles((prev) => prev.filter((file) => file.id !== id));
  }

  function clearAll() {
    setFiles([]);
  }

  // Drag-and-drop reorder
  function handleDragStart(id: string) {
    setDraggedId(id);
  }

  function handleDropOnItem(targetId: string) {
    if (!draggedId || draggedId === targetId) return;
    setFiles((prev) => {
      const updated = [...prev];
      const fromIndex = updated.findIndex((f) => f.id === draggedId);
      const toIndex = updated.findIndex((f) => f.id === targetId);
      const [moved] = updated.splice(fromIndex, 1);
      updated.splice(toIndex, 0, moved);
      return updated;
    });
    setDraggedId(null);
  }

  function handleMerge() {
    // Placeholder: wire up real PDF merge API/library here
    alert(`Merging ${files.length} PDF files... (not yet implemented)`);
  }

  return (
    <div className="flex flex-col gap-6 max-w-2xl">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-md bg-muted">
          <GitMerge className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-xl font-semibold leading-none">Merge PDF</h1>
          <p className="text-sm text-muted-foreground mt-1">Combine multiple PDF files into one</p>
        </div>
        {files.length > 0 && (
          <Badge variant="secondary" className="ml-auto">
            {files.length} file{files.length > 1 ? "s" : ""}
          </Badge>
        )}
      </div>

      {/* Drop zone */}
      <div
        className={`flex flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed p-10 transition-colors cursor-pointer ${
          isDraggingOver ? "border-primary bg-primary/5" : "border-border hover:border-muted-foreground/50"
        }`}
        onDragOver={(e) => { e.preventDefault(); setIsDraggingOver(true); }}
        onDragLeave={() => setIsDraggingOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDraggingOver(false);
          addFiles(e.dataTransfer.files);
        }}
        onClick={() => fileInputRef.current?.click()}
      >
        <Upload className="h-8 w-8 text-muted-foreground" />
        <div className="text-center">
          <p className="text-sm font-medium">Drop PDF files here</p>
          <p className="text-xs text-muted-foreground mt-1">or click to browse</p>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf"
          multiple
          className="hidden"
          onChange={(e) => addFiles(e.target.files)}
        />
      </div>

      {/* File list */}
      {files.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
            Files — drag to reorder
          </p>
          <div className="flex flex-col gap-1 rounded-lg border divide-y">
            {files.map((file, index) => (
              <div
                key={file.id}
                draggable
                onDragStart={() => handleDragStart(file.id)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDropOnItem(file.id)}
                className={`flex items-center gap-3 px-3 py-2.5 transition-opacity ${
                  draggedId === file.id ? "opacity-40" : "opacity-100"
                }`}
              >
                <GripVertical className="h-4 w-4 shrink-0 text-muted-foreground cursor-grab" />
                <span className="text-xs text-muted-foreground w-5 shrink-0 tabular-nums">
                  {index + 1}
                </span>
                <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
                <span className="text-sm font-medium flex-1 truncate">{file.name}</span>
                <span className="text-xs text-muted-foreground shrink-0">
                  {formatFileSize(file.size)}
                </span>
                <button
                  onClick={() => removeFile(file.id)}
                  className="shrink-0 text-muted-foreground hover:text-destructive transition-colors"
                  aria-label={`Remove ${file.name}`}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-1">
            <Button onClick={handleMerge} disabled={files.length < 2} className="flex-1">
              Merge {files.length} PDF{files.length > 1 ? "s" : ""}
            </Button>
            <Button variant="outline" onClick={clearAll}>
              Clear All
            </Button>
          </div>
          {files.length < 2 && (
            <p className="text-xs text-muted-foreground">Add at least 2 PDF files to merge.</p>
          )}
        </div>
      )}
    </div>
  );
}
