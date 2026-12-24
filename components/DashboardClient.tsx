"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpDown,
  Bookmark,
  LayoutGrid,
  List,
  Plus,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import { ImportTemplateModal } from "@/components/ImportTemplateModal";
import { Sidebar } from "@/components/Sidebar";
import { TemplateCard } from "@/components/TemplateCard";
import { TemplateInspectorModal } from "@/components/TemplateInspectorModal";
import { Topbar } from "@/components/Topbar";
import {
  STORAGE_KEYS,
  loadImportedTemplates,
  loadSavedIds,
  persistJson,
} from "@/lib/storage";
import { LAMAN_TEMPLATES } from "@/lib/templates";
import {
  TEMPLATE_CATEGORIES,
  type LayoutMode,
  type SortOption,
  type TemplateCategory,
  type TemplateCategoryFilter,
  type TemplateItem,
  type ViewMode,
} from "@/types/template";

export function DashboardClient() {
  const [importedTemplates, setImportedTemplates] = useState<TemplateItem[]>(
    []
  );
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [view, setView] = useState<ViewMode>("all");
  const [category, setCategory] = useState<TemplateCategoryFilter>("Semua");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortOption>("curated");
  const [layout, setLayout] = useState<LayoutMode>("grid");
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateItem | null>(
    null
  );
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Hydrate saved bookmarks and local imported templates from localStorage
  useEffect(() => {
    setImportedTemplates(loadImportedTemplates());
    setSavedIds(loadSavedIds());
  }, []);

  // "/" keyboard shortcut to focus search
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.key === "/" &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey &&
        !selectedTemplate &&
        !isImportOpen
      ) {
        const target = event.target as HTMLElement | null;
        if (target && target.matches("input, textarea, select")) return;
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedTemplate, isImportOpen]);

  const notify = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMessage(null), 3000);
  }, []);

  const allTemplates = useMemo(
    () => [...LAMAN_TEMPLATES, ...importedTemplates],
    [importedTemplates]
  );

  const savedSet = useMemo(() => new Set(savedIds), [savedIds]);

  const savedCount = useMemo(
    () => allTemplates.filter((t) => savedSet.has(t.id)).length,
    [allTemplates, savedSet]
  );

  const baseTemplates = useMemo(
    () =>
      view === "saved"
        ? allTemplates.filter((t) => savedSet.has(t.id))
        : allTemplates,
    [allTemplates, view, savedSet]
  );

  const categoryCounts = useMemo(() => {
    const counts = {} as Record<TemplateCategory, number>;
    for (const c of TEMPLATE_CATEGORIES) {
      if (c !== "Semua") {
        counts[c] = allTemplates.filter((t) => t.category === c).length;
      }
    }
    return counts;
  }, [allTemplates]);

  const filteredTemplates = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = baseTemplates.filter((t) => {
      if (category !== "Semua" && t.category !== category) return false;
      if (!q) return true;
      const haystack =
        `${t.title} ${t.category} ${t.tags.join(" ")} ${t.description} ${t.framework ?? ""}`.toLowerCase();
      return haystack.includes(q);
    });

    if (sort === "name") {
      return [...list].sort((a, b) => a.title.localeCompare(b.title));
    }
    if (sort === "newest") {
      return [...list].sort((a, b) => b.date.localeCompare(a.date));
    }
    return list;
  }, [baseTemplates, category, query, sort]);

  const handleToggleSave = useCallback(
    (id: string) => {
      const next = new Set(savedSet);
      const willSave = !next.has(id);
      if (willSave) next.add(id);
      else next.delete(id);

      const nextArr = [...next];
      if (!persistJson(STORAGE_KEYS.saved, nextArr)) {
        notify("Browser tidak dapat menyimpan koleksi.");
        return;
      }
      setSavedIds(nextArr);
      notify(
        willSave
          ? "Template disimpan ke koleksimu."
          : "Template dihapus dari koleksi tersimpan."
      );
    },
    [savedSet, notify]
  );

  const handleImportTemplate = useCallback(
    (newTemplate: TemplateItem): boolean => {
      const nextImported = [...importedTemplates, newTemplate];
      if (!persistJson(STORAGE_KEYS.templates, nextImported)) {
        return false;
      }
      setImportedTemplates(nextImported);
      setView("all");
      setCategory("Semua");
      setQuery("");
      setSort("newest");
      notify("Template berhasil ditambahkan ke koleksimu.");
      return true;
    },
    [importedTemplates, notify]
  );

  const handleDeleteLocal = useCallback(
    (template: TemplateItem) => {
      const nextImported = importedTemplates.filter((t) => t.id !== template.id);
      persistJson(STORAGE_KEYS.templates, nextImported);
      setImportedTemplates(nextImported);

      if (savedSet.has(template.id)) {
        const nextSaved = savedIds.filter((id) => id !== template.id);
        persistJson(STORAGE_KEYS.saved, nextSaved);
        setSavedIds(nextSaved);
      }
      if (selectedTemplate?.id === template.id) {
        setSelectedTemplate(null);
      }
      notify(`"${template.title}" dihapus dari penyimpanan lokal.`);
    },
    [importedTemplates, savedIds, savedSet, selectedTemplate, notify]
  );

  const handleDownload = useCallback(
    (template: TemplateItem) => {
      if (template.downloadUrl) {
        const link = document.createElement("a");
        link.href = template.downloadUrl;
        link.download = `${template.id}-react.zip`;
        document.body.append(link);
        link.click();
        link.remove();
        notify(`Download source ZIP ${template.title} dimulai.`);
        return;
      }

      const blobUrl = URL.createObjectURL(
        new Blob([template.html], { type: "text/html;charset=utf-8" })
      );
      const link = document.createElement("a");
      link.href = blobUrl;
      const slug =
        template.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "") || "template";
      link.download = `${slug}.html`;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(blobUrl), 30000);
      notify("Download HTML dimulai.");
    },
    [notify]
  );

  const handleResetFilters = () => {
    setView("all");
    setCategory("Semua");
    setQuery("");
    setSort("curated");
  };

  const hasActiveFilter =
    view === "saved" || category !== "Semua" || query.trim().length > 0;

  return (
    <div className="min-h-dvh bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <Sidebar
        view={view}
        category={category}
        totalCount={allTemplates.length}
        savedCount={savedCount}
        categoryCounts={categoryCounts}
        mobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        onSelectView={(nextView) => {
          setView(nextView);
          setCategory("Semua");
        }}
        onSelectCategory={(nextCat) => {
          setCategory(nextCat);
        }}
        onOpenImport={() => setIsImportOpen(true)}
      />

      {/* Main Workspace */}
      <div className="flex min-h-dvh flex-col lg:pl-[244px]">
        <Topbar
          view={view}
          category={category}
          onOpenMobileMenu={() => setIsMobileSidebarOpen(true)}
          onOpenImport={() => setIsImportOpen(true)}
        />

        <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 py-6 sm:px-6 lg:px-8">
          {/* Compact Workspace Header */}
          <section className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-xl font-semibold tracking-[-0.025em] text-[var(--text-primary)] sm:text-2xl">
                {view === "saved" ? "Koleksi Tersimpan" : "Koleksi Template"}
              </h1>
              <p className="mt-1 text-[13px] text-[var(--text-secondary)]">
                {view === "saved"
                  ? "Daftar template landing page yang kamu tandai untuk proyek berikutnya."
                  : "Preview langsung desktop & mobile, inspeksi kode sumber, dan unduh siap pakai."}
              </p>
            </div>

            {hasActiveFilter && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex h-8 w-fit items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset filter
              </button>
            )}
          </section>

          {/* Minimalist Live Metrics Strip */}
          <section
            aria-label="Ringkasan koleksi"
            className="mb-6 grid grid-cols-2 divide-y divide-[var(--border-subtle)] overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] sm:grid-cols-4 sm:divide-x sm:divide-y-0"
          >
            <div className="px-4 py-3">
              <p className="text-[11px] font-medium text-[var(--text-muted)]">
                Total Template
              </p>
              <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-[var(--text-primary)]">
                {allTemplates.length}
              </p>
            </div>
            <div className="border-l border-[var(--border-subtle)] px-4 py-3 sm:border-l-0">
              <p className="text-[11px] font-medium text-[var(--text-muted)]">
                Tersimpan
              </p>
              <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-[var(--text-primary)]">
                {savedCount}
              </p>
            </div>
            <div className="px-4 py-3">
              <p className="text-[11px] font-medium text-[var(--text-muted)]">
                Impor Lokal
              </p>
              <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-[var(--text-primary)]">
                {importedTemplates.length}
              </p>
            </div>
            <div className="border-l border-[var(--border-subtle)] px-4 py-3 sm:border-l-0">
              <p className="text-[11px] font-medium text-[var(--text-muted)]">
                Menampilkan
              </p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-mono text-lg font-semibold tabular-nums text-[var(--text-primary)]">
                  {filteredTemplates.length}
                </span>
                <span className="truncate text-[11px] text-[var(--text-muted)]">
                  {category === "Semua" ? "semua kategori" : category}
                </span>
              </div>
            </div>
          </section>

          {/* Search, Sort & Layout Toolbar */}
          <section aria-label="Pencarian dan pengurutan" className="mb-4 flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <label className="relative flex h-9 flex-1 items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 transition-colors focus-within:border-[var(--border-strong)]">
              <Search className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
              <input
                ref={searchInputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari template, framework, atau tag…"
                autoComplete="off"
                className="w-full bg-transparent px-2.5 text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Hapus pencarian"
                  className="rounded p-0.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : (
                <kbd className="hidden rounded border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)] sm:inline-block">
                  /
                </kbd>
              )}
            </label>

            <div className="flex items-center gap-2">
              <label className="inline-flex h-9 flex-1 items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 sm:flex-initial">
                <ArrowUpDown className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                <select
                  aria-label="Urutkan template"
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortOption)}
                  className="w-full bg-transparent text-xs font-medium text-[var(--text-primary)] focus:outline-none cursor-pointer"
                >
                  <option value="curated" className="bg-[var(--bg-surface)]">
                    Pilihan kurasi
                  </option>
                  <option value="newest" className="bg-[var(--bg-surface)]">
                    Terbaru
                  </option>
                  <option value="name" className="bg-[var(--bg-surface)]">
                    Nama A–Z
                  </option>
                </select>
              </label>

              <div
                role="group"
                aria-label="Tata letak daftar"
                className="inline-flex h-9 items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-0.5"
              >
                <button
                  type="button"
                  onClick={() => setLayout("grid")}
                  aria-pressed={layout === "grid"}
                  aria-label="Tampilan grid"
                  className={`inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors cursor-pointer ${
                    layout === "grid"
                      ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setLayout("list")}
                  aria-pressed={layout === "list"}
                  aria-label="Tampilan daftar"
                  className={`inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors cursor-pointer ${
                    layout === "list"
                      ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <List className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </section>

          {/* Category Filter Chips */}
          <div
            aria-label="Filter kategori"
            className="no-scrollbar mb-6 flex items-center gap-1.5 overflow-x-auto pb-1"
          >
            {TEMPLATE_CATEGORIES.map((cat) => {
              const isActive = category === cat;
              const count = baseTemplates.filter(
                (t) => cat === "Semua" || t.category === cat
              ).length;

              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  aria-pressed={isActive}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    isActive
                      ? "border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg-canvas)]"
                      : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <span>{cat}</span>
                  <span
                    className={`font-mono text-[10px] tabular-nums ${
                      isActive ? "opacity-75" : "text-[var(--text-muted)]"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => {
                setView(view === "saved" ? "all" : "saved");
                setCategory("Semua");
              }}
              aria-pressed={view === "saved"}
              className={`ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                view === "saved"
                  ? "border-[var(--accent)]/50 bg-[var(--accent-soft)] text-[var(--accent-text)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
              }`}
            >
              <Bookmark className="h-3 w-3" />
              <span>Tersimpan</span>
            </button>
          </div>

          {/* Template Grid / List or Empty State */}
          {filteredTemplates.length > 0 ? (
            <section
              aria-label="Daftar template"
              className={
                layout === "grid"
                  ? "grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3"
                  : "flex flex-col gap-3"
              }
            >
              {filteredTemplates.map((template) => (
                <TemplateCard
                  key={template.id}
                  template={template}
                  layout={layout}
                  saved={savedSet.has(template.id)}
                  onOpen={setSelectedTemplate}
                  onToggleSave={handleToggleSave}
                  onDownload={handleDownload}
                  onDeleteLocal={
                    template.local ? handleDeleteLocal : undefined
                  }
                />
              ))}
            </section>
          ) : (
            <section className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)]/50 px-6 py-16 text-center">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)]">
                {view === "saved" && baseTemplates.length === 0 ? (
                  <Bookmark className="h-4 w-4" />
                ) : (
                  <Search className="h-4 w-4" />
                )}
              </div>
              <h2 className="mt-4 text-sm font-semibold text-[var(--text-primary)]">
                {view === "saved" && baseTemplates.length === 0
                  ? "Koleksi tersimpan masih kosong"
                  : "Tidak ada template yang cocok"}
              </h2>
              <p className="mt-1 max-w-sm text-xs leading-relaxed text-[var(--text-secondary)]">
                {view === "saved" && baseTemplates.length === 0
                  ? "Klik ikon bookmark pada kartu template untuk menyimpannya di sini agar mudah diakses kembali."
                  : "Coba ubah kata kunci pencarian, pilih kategori lain, atau impor file HTML milikmu sendiri."}
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[var(--btn-primary-bg)] px-3.5 text-xs font-medium text-[var(--btn-primary-text)] transition-colors hover:bg-[var(--btn-primary-hover)] cursor-pointer"
                >
                  Jelajahi semua template
                </button>
                <button
                  type="button"
                  onClick={() => setIsImportOpen(true)}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-hover)] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Impor HTML
                </button>
              </div>
            </section>
          )}

          {/* Minimalist Workspace Footer */}
          <footer className="mt-auto pt-12">
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-5 pb-2 text-[11px] text-[var(--text-muted)]">
              <span>
                <strong className="font-semibold text-[var(--text-secondary)]">
                  laman.
                </strong>{" "}
                Landing Page Library
              </span>
              <span className="font-mono">
                Preview · Source Explorer · Local-first
              </span>
            </div>
          </footer>
        </main>
      </div>

      {/* Modals */}
      <TemplateInspectorModal
        template={selectedTemplate}
        onClose={() => setSelectedTemplate(null)}
        onDownload={handleDownload}
        onNotify={notify}
      />

      <ImportTemplateModal
        open={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        onImport={handleImportTemplate}
      />

      {/* Minimalist Toast */}
      <div
        role="status"
        aria-live="polite"
        className={`pointer-events-none fixed right-4 bottom-4 z-50 transition-all duration-200 sm:right-6 sm:bottom-6 ${
          toastMessage
            ? "translate-y-0 opacity-100"
            : "translate-y-2 opacity-0"
        }`}
      >
        {toastMessage && (
          <div className="rounded-lg border border-[var(--border-strong)] bg-[var(--btn-primary-bg)] px-3.5 py-2 text-xs font-medium text-[var(--btn-primary-text)] shadow-lg">
            {toastMessage}
          </div>
        )}
      </div>
    </div>
  );
}
