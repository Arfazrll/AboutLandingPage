"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Bookmark,
  Download,
  Eye,
  Trash2,
} from "lucide-react";
import { buildSandboxedPreviewHtml } from "@/lib/templates";
import type { LayoutMode, TemplateItem } from "@/types/template";

interface TemplateCardProps {
  template: TemplateItem;
  layout: LayoutMode;
  saved: boolean;
  onOpen: (template: TemplateItem) => void;
  onToggleSave: (id: string) => void;
  onDownload: (template: TemplateItem) => void;
  onDeleteLocal?: (template: TemplateItem) => void;
}

function ScaledThumbnail({ template }: { template: TemplateItem }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.32);

  useEffect(() => {
    if (template.cover) return;
    const node = containerRef.current;
    if (!node) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.width > 0) {
          setScale(entry.contentRect.width / 1000);
        }
      }
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [template.cover]);

  return (
    <div ref={containerRef} className="relative h-full w-full overflow-hidden bg-white">
      {template.cover ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={template.cover}
          alt={template.title}
          className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.015]"
        />
      ) : (
        <iframe
          title={`Cuplikan ${template.title}`}
          sandbox=""
          scrolling="no"
          tabIndex={-1}
          loading="lazy"
          srcDoc={buildSandboxedPreviewHtml(template.html)}
          style={{
            width: 1000,
            height: 625,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
          }}
          className="pointer-events-none absolute inset-0 border-0"
        />
      )}
    </div>
  );
}

export function TemplateCard({
  template,
  layout,
  saved,
  onOpen,
  onToggleSave,
  onDownload,
  onDeleteLocal,
}: TemplateCardProps) {
  const formatLabel = template.local
    ? "HTML Lokal"
    : template.downloadUrl
      ? "Source ZIP"
      : "Gratis";

  if (layout === "list") {
    return (
      <article className="group flex flex-col gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 transition-colors hover:border-[var(--border-strong)] sm:flex-row sm:items-center sm:gap-4">
        <button
          type="button"
          onClick={() => onOpen(template)}
          className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-lg border border-[var(--border-subtle)] text-left sm:w-36 cursor-pointer"
          aria-label={`Preview ${template.title}`}
        >
          <ScaledThumbnail template={template} />
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onOpen(template)}
              className="truncate text-sm font-semibold text-[var(--text-primary)] transition-colors hover:text-[var(--accent)] cursor-pointer"
            >
              {template.title}
            </button>
            {template.badge && (
              <span className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]">
                {template.badge}
              </span>
            )}
          </div>
          <p className="mt-1 truncate text-xs text-[var(--text-secondary)]">
            {template.description}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
            <span>{template.author || (template.local ? "Koleksi pribadi" : "Laman Studio")}</span>
            <span>·</span>
            <span>{template.category}</span>
            <span>·</span>
            <span className="font-mono">{template.framework || "HTML + CSS"}</span>
            {template.sectionsCount && (
              <>
                <span>·</span>
                <span className="font-mono">{template.sectionsCount} sections</span>
              </>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center justify-end gap-1.5 border-t border-[var(--border-subtle)] pt-2.5 sm:border-t-0 sm:pt-0">
          <button
            type="button"
            onClick={() => onOpen(template)}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)] cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5" />
            Preview
          </button>

          <button
            type="button"
            onClick={() => onDownload(template)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] cursor-pointer"
            aria-label={`Download ${template.title}`}
            title={`Download ${formatLabel}`}
          >
            <Download className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => onToggleSave(template.id)}
            aria-pressed={saved}
            aria-label={`${saved ? "Hapus dari" : "Simpan ke"} koleksi: ${template.title}`}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
              saved
                ? "border-[var(--accent)]/40 bg-[var(--accent-soft)] text-[var(--accent)]"
                : "border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Bookmark className={`h-3.5 w-3.5 ${saved ? "fill-current" : ""}`} />
          </button>

          {template.local && onDeleteLocal && (
            <button
              type="button"
              onClick={() => onDeleteLocal(template)}
              aria-label={`Hapus template lokal ${template.title}`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-muted)] transition-colors hover:border-red-500/40 hover:text-red-500 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </article>
    );
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] transition-colors hover:border-[var(--border-strong)]">
      {/* Preview Frame */}
      <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[var(--border-subtle)]">
        <ScaledThumbnail template={template} />

        {/* Clean hover action bar */}
        <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/0 opacity-0 transition-all duration-200 group-hover:bg-black/25 group-hover:opacity-100 focus-within:bg-black/25 focus-within:opacity-100">
          <button
            type="button"
            onClick={() => onOpen(template)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#141413] px-3 py-1.5 text-xs font-medium text-white shadow-sm transition-transform hover:scale-[1.02] cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5" />
            Preview
          </button>

          {template.previewUrl && (
            <a
              href={template.previewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-xs font-medium text-[#141413] shadow-sm transition-transform hover:scale-[1.02]"
            >
              Tab baru
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>

      {/* Card body */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onOpen(template)}
                className="truncate text-left text-sm font-semibold text-[var(--text-primary)] transition-colors hover:text-[var(--accent)] cursor-pointer"
              >
                {template.title}
              </button>
              {template.badge && (
                <span className="shrink-0 rounded border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]">
                  {template.badge}
                </span>
              )}
            </div>
            <p className="mt-0.5 truncate text-xs text-[var(--text-secondary)]">
              {template.author || (template.local ? "Koleksi pribadi" : "Laman Studio")}{" "}
              <span className="text-[var(--text-muted)]">·</span> {template.category}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            {template.local && onDeleteLocal && (
              <button
                type="button"
                onClick={() => onDeleteLocal(template)}
                aria-label={`Hapus template lokal ${template.title}`}
                title="Hapus dari browser"
                className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-red-500 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}

            <button
              type="button"
              onClick={() => onToggleSave(template.id)}
              aria-pressed={saved}
              aria-label={`${saved ? "Hapus dari" : "Simpan ke"} koleksi: ${template.title}`}
              className={`inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors cursor-pointer ${
                saved
                  ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                  : "text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
              }`}
            >
              <Bookmark className={`h-3.5 w-3.5 ${saved ? "fill-current" : ""}`} />
            </button>
          </div>
        </div>

        {/* Footer tags & format */}
        <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-secondary)]">
              {template.framework || "HTML + CSS"}
            </span>
            {template.tags.slice(0, 2).map((tag) => (
              <span
                key={tag}
                className="rounded border border-[var(--border-subtle)] px-1.5 py-0.5 text-[10px] text-[var(--text-muted)]"
              >
                {tag}
              </span>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onDownload(template)}
            className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] cursor-pointer"
          >
            {formatLabel}
            <ArrowUpRight className="h-3 w-3" />
          </button>
        </div>
      </div>
    </article>
  );
}
