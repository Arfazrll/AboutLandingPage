"use client";

import {
  ArrowUpRight,
  Bookmark,
  Briefcase,
  FolderKanban,
  Layers,
  LayoutGrid,
  Plus,
  Rocket,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import type { ComponentType } from "react";
import {
  TEMPLATE_CATEGORIES,
  type TemplateCategory,
  type TemplateCategoryFilter,
  type ViewMode,
} from "@/types/template";

const CATEGORY_ICON_MAP: Record<
  TemplateCategory,
  ComponentType<{ className?: string }>
> = {
  Personal: User,
  SaaS: Layers,
  Agency: Briefcase,
  Portfolio: FolderKanban,
  Startup: Rocket,
  "E-commerce": ShoppingBag,
};

interface SidebarProps {
  view: ViewMode;
  category: TemplateCategoryFilter;
  totalCount: number;
  savedCount: number;
  categoryCounts: Record<TemplateCategory, number>;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onSelectView: (view: ViewMode) => void;
  onSelectCategory: (category: TemplateCategoryFilter) => void;
  onOpenImport: () => void;
}

export function Sidebar({
  view,
  category,
  totalCount,
  savedCount,
  categoryCounts,
  mobileOpen,
  onCloseMobile,
  onSelectView,
  onSelectCategory,
  onOpenImport,
}: SidebarProps) {
  const categories = TEMPLATE_CATEGORIES.filter(
    (c): c is TemplateCategory => c !== "Semua"
  );

  const handleViewClick = (nextView: ViewMode) => {
    onSelectView(nextView);
    onCloseMobile();
  };

  const handleCategoryClick = (nextCategory: TemplateCategory) => {
    onSelectCategory(nextCategory);
    onCloseMobile();
  };

  const content = (
    <div className="flex h-full flex-col bg-[var(--bg-sidebar)] px-3.5 py-4">
      {/* Brand header */}
      <div className="mb-6 flex items-center justify-between px-1.5">
        <button
          type="button"
          onClick={() => handleViewClick("all")}
          className="flex items-center gap-2.5 text-left cursor-pointer"
          aria-label="Laman beranda"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] font-mono text-sm font-bold tracking-tight">
            L
          </span>
          <span className="flex items-baseline gap-0.5 text-[17px] font-semibold tracking-[-0.03em] text-[var(--text-primary)]">
            laman
            <span className="text-[var(--accent)]">.</span>
          </span>
          <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[var(--text-muted)]">
            v2
          </span>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-md p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] lg:hidden cursor-pointer"
          aria-label="Tutup navigasi"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Primary workspace nav */}
      <div className="mb-5">
        <p className="mb-1.5 px-2.5 text-[10px] font-semibold tracking-[0.08em] uppercase text-[var(--text-muted)]">
          Workspace
        </p>
        <nav aria-label="Navigasi utama" className="space-y-0.5">
          <button
            type="button"
            onClick={() => handleViewClick("all")}
            aria-current={view === "all" && category === "Semua" ? "page" : undefined}
            className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] transition-colors cursor-pointer ${
              view === "all" && category === "Semua"
                ? "bg-[var(--bg-active)] font-medium text-[var(--text-primary)]"
                : "text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
            }`}
          >
            <LayoutGrid className="h-4 w-4 shrink-0 opacity-80" />
            <span className="truncate">Jelajahi template</span>
            <span className="ml-auto rounded bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[11px] tabular-nums text-[var(--text-muted)] border border-[var(--border-subtle)]">
              {totalCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleViewClick("saved")}
            aria-current={view === "saved" ? "page" : undefined}
            className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] transition-colors cursor-pointer ${
              view === "saved"
                ? "bg-[var(--bg-active)] font-medium text-[var(--text-primary)]"
                : "text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Bookmark className="h-4 w-4 shrink-0 opacity-80" />
            <span className="truncate">Koleksi tersimpan</span>
            <span className="ml-auto rounded bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[11px] tabular-nums text-[var(--text-muted)] border border-[var(--border-subtle)]">
              {savedCount}
            </span>
          </button>
        </nav>
      </div>

      <div className="mx-2 mb-5 h-px bg-[var(--border-subtle)]" />

      {/* Category navigation */}
      <div className="flex-1 overflow-y-auto">
        <p className="mb-1.5 px-2.5 text-[10px] font-semibold tracking-[0.08em] uppercase text-[var(--text-muted)]">
          Kategori
        </p>
        <nav aria-label="Kategori template" className="space-y-0.5">
          {categories.map((cat) => {
            const Icon = CATEGORY_ICON_MAP[cat];
            const isActive = category === cat;
            const count = categoryCounts[cat] ?? 0;

            return (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategoryClick(cat)}
                aria-pressed={isActive}
                className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] transition-colors cursor-pointer ${
                  isActive
                    ? "bg-[var(--bg-active)] font-medium text-[var(--text-primary)]"
                    : "text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0 opacity-75" />
                <span className="truncate">{cat}</span>
                {count > 0 && (
                  <span className="ml-auto font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom local import module */}
      <div className="mt-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-[var(--text-primary)]">
            Impor HTML Lokal
          </span>
          <span className="font-mono text-[10px] text-[var(--text-muted)]">
            ≤ 1 MB
          </span>
        </div>
        <p className="mt-1 text-[11px] leading-relaxed text-[var(--text-secondary)]">
          Tambahkan file HTML mandiri untuk preview &amp; arsip pribadi di browser.
        </p>
        <button
          type="button"
          onClick={() => {
            onCloseMobile();
            onOpenImport();
          }}
          className="mt-3 flex w-full items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)] cursor-pointer"
        >
          <span className="inline-flex items-center gap-1.5">
            <Plus className="h-3.5 w-3.5" />
            Tambah template
          </span>
          <ArrowUpRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
        </button>
      </div>

      {/* Footer status */}
      <div className="mt-3.5 flex items-center justify-between px-1.5 text-[11px] text-[var(--text-muted)]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
          Local-first
        </span>
        <span className="font-mono text-[10px]">Next.js TS</span>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-20 lg:block lg:w-[244px] lg:border-r lg:border-[var(--border-subtle)]">
        {content}
      </aside>

      {/* Mobile slide-over sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu navigasi">
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
            onClick={onCloseMobile}
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-[264px] border-r border-[var(--border-subtle)] shadow-2xl">
            {content}
          </aside>
        </div>
      )}
    </>
  );
}
