"use client";

import { ChevronRight, Menu, Plus } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import type { TemplateCategoryFilter, ViewMode } from "@/types/template";

interface TopbarProps {
  view: ViewMode;
  category: TemplateCategoryFilter;
  onOpenMobileMenu: () => void;
  onOpenImport: () => void;
}

export function Topbar({
  view,
  category,
  onOpenMobileMenu,
  onOpenImport,
}: TopbarProps) {
  const sectionLabel =
    view === "saved" ? "Koleksi tersimpan" : "Jelajahi template";

  return (
    <header className="sticky top-0 z-10 flex h-14 items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      {/* Left: mobile menu + breadcrumb */}
      <div className="flex min-w-0 items-center gap-2.5">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] lg:hidden cursor-pointer"
          aria-label="Buka menu navigasi"
        >
          <Menu className="h-4 w-4" />
        </button>

        <nav
          aria-label="Breadcrumb"
          className="flex min-w-0 items-center gap-1.5 text-[13px]"
        >
          <span className="hidden text-[var(--text-muted)] sm:inline">
            Library
          </span>
          <ChevronRight className="hidden h-3.5 w-3.5 text-[var(--text-muted)] sm:inline" />
          <span className="truncate font-medium text-[var(--text-primary)]">
            {sectionLabel}
          </span>
          {category !== "Semua" && (
            <>
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
              <span className="truncate text-[var(--text-secondary)]">
                {category}
              </span>
            </>
          )}
        </nav>
      </div>

      {/* Right: theme toggle + primary action */}
      <div className="flex shrink-0 items-center gap-2.5">
        <ThemeToggle />

        <button
          type="button"
          onClick={onOpenImport}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[var(--btn-primary-bg)] px-3 text-xs font-medium text-[var(--btn-primary-text)] transition-colors hover:bg-[var(--btn-primary-hover)] cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Tambah template</span>
          <span className="sm:hidden">Impor</span>
        </button>
      </div>
    </header>
  );
}
