"use client";

import { useEffect, useRef, useState, type DragEvent, type FormEvent } from "react";
import { ArrowUpRight, FileCode2, Upload, X } from "lucide-react";
import {
  TEMPLATE_CATEGORIES,
  type TemplateCategory,
  type TemplateItem,
} from "@/types/template";

interface ImportTemplateModalProps {
  open: boolean;
  onClose: () => void;
  onImport: (template: TemplateItem) => boolean;
}

const IMPORT_CATEGORIES = TEMPLATE_CATEGORIES.filter(
  (c): c is TemplateCategory => c !== "Semua"
);

export function ImportTemplateModal({
  open,
  onClose,
  onImport,
}: ImportTemplateModalProps) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<TemplateCategory>("Personal");
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setError("");
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const pickFile = (picked: File | null) => {
    setError("");
    setFile(picked);
    if (picked && !title.trim()) {
      const inferred = picked.name
        .replace(/\.html?$/i, "")
        .replace(/[-_]+/g, " ")
        .trim()
        .slice(0, 60);
      if (inferred) {
        setTitle(inferred.charAt(0).toUpperCase() + inferred.slice(1));
      }
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const dropped = e.dataTransfer.files?.[0] ?? null;
    if (dropped) pickFile(dropped);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError("Nama template tidak boleh kosong.");
      return;
    }
    if (!file || !/\.html?$/i.test(file.name)) {
      setError("Pilih file HTML (.html atau .htm).");
      return;
    }
    if (file.size > 1024 * 1024) {
      setError("Ukuran file maksimal 1 MB.");
      return;
    }

    setSubmitting(true);
    try {
      const html = await file.text();
      if (!/<(?:html|body|main|section|div|h1)\b/i.test(html)) {
        setError("File belum berisi markup HTML yang bisa dipreview.");
        return;
      }

      const newTemplate: TemplateItem = {
        id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        title: trimmedTitle,
        category,
        html,
        tags: ["Custom"],
        badge: "Milikmu",
        local: true,
        date: new Date().toISOString(),
        description: "Template pribadi, tersimpan di browser ini.",
        author: "Koleksi pribadi",
        framework: "HTML + CSS",
      };

      const savedOk = onImport(newTemplate);
      if (!savedOk) {
        setError(
          "Penyimpanan browser penuh atau tidak tersedia. Template belum disimpan."
        );
        return;
      }

      setTitle("");
      setCategory("Personal");
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      onClose();
    } catch {
      setError("File gagal dibaca. Coba pilih ulang file HTML.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[3px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="import-dialog-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-4">
          <div>
            <h2
              id="import-dialog-title"
              className="text-sm font-semibold text-[var(--text-primary)]"
            >
              Tambah template lokal
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              Disimpan secara lokal di browser untuk preview &amp; arsip pribadi.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup impor"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          {/* File Dropzone */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-primary)]">
              File template (.html)
            </label>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-4 py-5 text-center transition-colors ${
                dragging
                  ? "border-[var(--accent)] bg-[var(--accent-soft)]/50"
                  : "border-[var(--border-strong)] bg-[var(--bg-subtle)]/70 hover:border-[var(--text-muted)]"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".html,.htm,text/html"
                onChange={(e) => pickFile(e.target.files?.[0] ?? null)}
                className="sr-only"
              />
              {file ? (
                <>
                  <FileCode2 className="h-6 w-6 text-[var(--accent)]" />
                  <p className="mt-2 max-w-full truncate text-xs font-medium text-[var(--text-primary)]">
                    {file.name}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-[var(--text-muted)]">
                    {(file.size / 1024).toFixed(1)} KB · Klik untuk ganti
                  </p>
                </>
              ) : (
                <>
                  <Upload className="h-5 w-5 text-[var(--text-muted)]" />
                  <p className="mt-2 text-xs font-medium text-[var(--text-primary)]">
                    Tarik file HTML ke sini atau klik untuk memilih
                  </p>
                  <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                    Maksimal 1 MB · Gunakan CSS inline agar mandiri
                  </p>
                </>
              )}
            </div>
          </div>

          {/* Name */}
          <div>
            <label
              htmlFor="import-title"
              className="mb-1.5 block text-xs font-medium text-[var(--text-primary)]"
            >
              Nama template
            </label>
            <input
              id="import-title"
              type="text"
              required
              maxLength={60}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Studio Senja"
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)]"
            />
          </div>

          {/* Category */}
          <div>
            <label
              htmlFor="import-category"
              className="mb-1.5 block text-xs font-medium text-[var(--text-primary)]"
            >
              Kategori
            </label>
            <select
              id="import-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as TemplateCategory)}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-[var(--border-strong)]"
            >
              {IMPORT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <p className="text-[11px] leading-relaxed text-[var(--text-muted)]">
            Preview HTML lokal membatasi JavaScript dan sumber eksternal demi keamanan.
          </p>

          {error && (
            <p
              role="alert"
              className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-500"
            >
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="h-9 rounded-lg border border-[var(--border-subtle)] px-3.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--btn-primary-bg)] px-4 text-xs font-medium text-[var(--btn-primary-text)] transition-colors hover:bg-[var(--btn-primary-hover)] disabled:opacity-50 cursor-pointer"
            >
              Tambahkan ke koleksi
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
