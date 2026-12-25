"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  Check,
  Code2,
  Copy,
  Download,
  Eye,
  FileCode,
  Monitor,
  Search,
  Smartphone,
  Tablet,
  X,
} from "lucide-react";
import { buildSandboxedPreviewHtml } from "@/lib/templates";
import type { TemplateItem } from "@/types/template";

type InspectorTab = "preview" | "code";
type ViewportSize = "desktop" | "tablet" | "mobile";

interface TemplateInspectorModalProps {
  template: TemplateItem | null;
  onClose: () => void;
  onDownload: (template: TemplateItem) => void;
  onNotify: (message: string) => void;
}

const sourceCache = new Map<string, Record<string, string>>();

function pickDefaultSourceFile(keys: string[]): string {
  const preferred = ["src/Plane.jsx", "src/Family.jsx", "src/main.jsx"];
  for (const name of preferred) {
    if (keys.includes(name)) return name;
  }
  return keys[0] ?? "";
}

export function TemplateInspectorModal({
  template,
  onClose,
  onDownload,
  onNotify,
}: TemplateInspectorModalProps) {
  const [tab, setTab] = useState<InspectorTab>("preview");
  const [viewport, setViewport] = useState<ViewportSize>("desktop");
  const [sourceFiles, setSourceFiles] = useState<Record<string, string> | null>(
    null
  );
  const [sourceError, setSourceError] = useState<string | null>(null);
  const [sourceLoading, setSourceLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<string>("");
  const [fileQuery, setFileQuery] = useState("");
  const [copied, setCopied] = useState(false);
  const codeRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!template) return;

    setTab("preview");
    setViewport("desktop");
    setFileQuery("");
    setSourceError(null);
    setCopied(false);

    if (!template.sourceUrl) {
      setSourceFiles(null);
      setSelectedFile("");
      setSourceLoading(false);
      return;
    }

    const cached = sourceCache.get(template.sourceUrl);
    if (cached) {
      setSourceFiles(cached);
      setSelectedFile(pickDefaultSourceFile(Object.keys(cached)));
      setSourceLoading(false);
      return;
    }

    let cancelled = false;
    setSourceLoading(true);
    setSourceFiles(null);

    fetch(template.sourceUrl)
      .then((res) => {
        if (!res.ok) throw new Error("Source unavailable");
        return res.json() as Promise<Record<string, string>>;
      })
      .then((data) => {
        if (cancelled) return;
        sourceCache.set(template.sourceUrl!, data);
        setSourceFiles(data);
        setSelectedFile(pickDefaultSourceFile(Object.keys(data)));
      })
      .catch(() => {
        if (!cancelled) {
          setSourceError(
            "Kode sumber gagal dimuat. Tutup dan buka ulang template untuk mencoba lagi."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setSourceLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [template]);

  useEffect(() => {
    if (!template) return;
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
  }, [template, onClose]);

  const fileList = useMemo(() => {
    if (!sourceFiles) return [];
    const defaultEntry = pickDefaultSourceFile(Object.keys(sourceFiles));
    const keys = Object.keys(sourceFiles).sort((a, b) => {
      if (a === defaultEntry) return -1;
      if (b === defaultEntry) return 1;
      return a.localeCompare(b);
    });
    if (!fileQuery.trim()) return keys;
    const q = fileQuery.toLowerCase();
    return keys.filter((name) => name.toLowerCase().includes(q));
  }, [sourceFiles, fileQuery]);

  if (!template) return null;

  const activeCode = template.sourceUrl
    ? sourceError ??
      (sourceLoading
        ? "Memuat kode sumber…"
        : sourceFiles?.[selectedFile] ?? "")
    : template.html;

  const lineCount = activeCode ? activeCode.split("\n").length : 0;

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(activeCode);
      setCopied(true);
      onNotify("Kode berhasil disalin.");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setTab("code");
      if (codeRef.current) {
        const selection = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(codeRef.current);
        selection?.removeAllRanges();
        selection?.addRange(range);
      }
      onNotify("Kode dipilih. Tekan Ctrl+C atau Cmd+C untuk menyalin.");
    }
  };

  const iframeWidthClass =
    viewport === "mobile"
      ? "w-[375px] max-w-full rounded-xl shadow-lg"
      : viewport === "tablet"
        ? "w-[768px] max-w-full rounded-xl shadow-lg"
        : "w-full rounded-lg";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 backdrop-blur-[3px] sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="inspector-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-[90dvh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-[var(--border-subtle)] px-5 py-3.5">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-[var(--text-secondary)]">
                {template.category}
              </span>
              {template.framework && (
                <span className="font-mono text-[11px] text-[var(--text-muted)]">
                  {template.framework}
                </span>
              )}
            </div>
            <h2
              id="inspector-title"
              className="mt-1 truncate text-base font-semibold tracking-tight text-[var(--text-primary)]"
            >
              {template.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[var(--border-subtle)] bg-[var(--bg-sidebar)] px-5 py-2.5">
          <div
            role="tablist"
            aria-label="Tampilan template"
            className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-0.5 text-xs"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === "preview"}
              onClick={() => setTab("preview")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 font-medium transition-colors cursor-pointer ${
                tab === "preview"
                  ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              Preview
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "code"}
              onClick={() => setTab("code")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 font-medium transition-colors cursor-pointer ${
                tab === "code"
                  ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              <Code2 className="h-3.5 w-3.5" />
              {template.sourceUrl ? "Kode sumber" : "Kode HTML"}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {tab === "preview" && (
              <div
                role="group"
                aria-label="Ukuran layar preview"
                className="inline-flex items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-0.5"
              >
                {(
                  [
                    { id: "desktop", label: "Desktop", Icon: Monitor },
                    { id: "tablet", label: "Tablet", Icon: Tablet },
                    { id: "mobile", label: "Mobile (375px)", Icon: Smartphone },
                  ] as const
                ).map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setViewport(id)}
                    aria-pressed={viewport === id}
                    aria-label={`Preview ${label}`}
                    title={label}
                    className={`inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors cursor-pointer ${
                      viewport === id
                        ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs"
                        : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </button>
                ))}
              </div>
            )}

            {template.previewUrl && (
              <a
                href={template.previewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-hover)]"
              >
                Tab baru
                <ArrowUpRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
              </a>
            )}

            <button
              type="button"
              onClick={handleCopyCode}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-hover)] cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                  Tersalin
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                  Salin kode
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onDownload(template)}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[var(--btn-primary-bg)] px-3 text-xs font-medium text-[var(--btn-primary-text)] transition-colors hover:bg-[var(--btn-primary-hover)] cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              {template.downloadUrl ? "Download ZIP" : "Download HTML"}
            </button>
          </div>
        </div>

        {/* Main Content Panel */}
        <div className="min-h-0 flex-1 overflow-hidden">
          {tab === "preview" ? (
            <div className="preview-stage-dots flex h-full w-full justify-center overflow-hidden p-3 sm:p-4">
              {template.previewUrl ? (
                <iframe
                  title={`Preview ${template.title}`}
                  src={template.previewUrl}
                  sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
                  className={`h-full border border-[var(--border-subtle)] bg-white transition-[width] duration-300 ${iframeWidthClass}`}
                />
              ) : (
                <iframe
                  title={`Preview ${template.title}`}
                  srcDoc={buildSandboxedPreviewHtml(template.html)}
                  sandbox=""
                  className={`h-full border border-[var(--border-subtle)] bg-white transition-[width] duration-300 ${iframeWidthClass}`}
                />
              )}
            </div>
          ) : (
            <div className="flex h-full flex-col bg-[var(--code-bg)] text-[var(--code-text)] md:flex-row">
              {template.sourceUrl && sourceFiles && (
                <>
                  {/* Mobile file selector */}
                  <div className="flex items-center gap-2 border-b border-[var(--code-border)] bg-[var(--code-surface)] px-4 py-2.5 md:hidden">
                    <FileCode className="h-4 w-4 shrink-0 text-[var(--code-muted)]" />
                    <select
                      aria-label="Pilih file sumber"
                      value={selectedFile}
                      onChange={(e) => setSelectedFile(e.target.value)}
                      className="min-w-0 flex-1 rounded-md border border-[var(--code-border)] bg-[var(--code-bg)] px-2 py-1 font-mono text-xs text-[var(--code-text)]"
                    >
                      {Object.keys(sourceFiles).map((name) => (
                        <option key={name} value={name}>
                          {name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Desktop split file explorer */}
                  <aside className="hidden w-64 shrink-0 flex-col border-r border-[var(--code-border)] bg-[var(--code-surface)] md:flex">
                    <div className="border-b border-[var(--code-border)] p-2.5">
                      <label className="flex items-center gap-2 rounded-md border border-[var(--code-border)] bg-[var(--code-bg)] px-2.5 py-1.5 text-xs">
                        <Search className="h-3.5 w-3.5 text-[var(--code-muted)]" />
                        <input
                          type="search"
                          value={fileQuery}
                          onChange={(e) => setFileQuery(e.target.value)}
                          placeholder={`Cari ${Object.keys(sourceFiles).length} file…`}
                          className="w-full bg-transparent text-xs text-[var(--code-text)] placeholder:text-[var(--code-muted)] focus:outline-none"
                        />
                      </label>
                    </div>
                    <div className="flex-1 overflow-y-auto p-1.5">
                      {fileList.map((name) => {
                        const isSelected = name === selectedFile;
                        return (
                          <button
                            key={name}
                            type="button"
                            onClick={() => setSelectedFile(name)}
                            className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left font-mono text-[11px] transition-colors cursor-pointer ${
                              isSelected
                                ? "bg-white/10 text-white"
                                : "text-zinc-400 hover:bg-white/5 hover:text-zinc-200"
                            }`}
                            title={name}
                          >
                            <FileCode className="h-3.5 w-3.5 shrink-0 opacity-60" />
                            <span className="truncate">{name}</span>
                          </button>
                        );
                      })}
                      {fileList.length === 0 && (
                        <p className="px-2 py-4 text-center text-xs text-zinc-500">
                          File tidak ditemukan.
                        </p>
                      )}
                    </div>
                  </aside>
                </>
              )}

              {/* Code viewer */}
              <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
                <div className="flex items-center justify-between border-b border-[var(--code-border)] bg-[var(--code-surface)] px-4 py-2 font-mono text-[11px] text-[var(--code-muted)]">
                  <span className="truncate">
                    {template.sourceUrl
                      ? selectedFile || "Memuat…"
                      : `${template.title.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "template"}.html`}
                  </span>
                  <span className="shrink-0 tabular-nums">{lineCount} baris</span>
                </div>
                <pre className="m-0 flex-1 overflow-auto p-5 font-mono text-xs leading-relaxed text-[var(--code-text)]">
                  <code ref={codeRef}>{activeCode}</code>
                </pre>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-sidebar)] px-5 py-2.5 text-[11px] text-[var(--text-muted)]">
          <span className="truncate">
            {template.description || "Template pribadi di koleksimu."}
          </span>
          <span className="shrink-0 font-mono">
            {template.framework
              ? `${template.framework} · ${template.sectionsCount ?? 18} sections · Source ZIP`
              : "HTML + CSS · Bebas dikustomisasi"}
          </span>
        </div>
      </div>
    </div>
  );
}
