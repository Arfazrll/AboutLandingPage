import {
  TEMPLATE_CATEGORIES,
  type TemplateCategory,
  type TemplateItem,
  type ThemeMode,
} from "@/types/template";

export const STORAGE_KEYS = {
  templates: "laman.templates",
  saved: "laman.saved",
  theme: "laman.theme",
} as const;

const VALID_CATEGORIES = new Set<string>(
  TEMPLATE_CATEGORIES.filter((c) => c !== "Semua")
);

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function persistJson<T>(key: string, value: T): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function loadImportedTemplates(): TemplateItem[] {
  const parsed = readJson<unknown>(STORAGE_KEYS.templates, []);
  if (!Array.isArray(parsed)) return [];
  return parsed.filter((item): item is TemplateItem => {
    if (!item || typeof item !== "object") return false;
    const t = item as Record<string, unknown>;
    return (
      typeof t.id === "string" &&
      typeof t.title === "string" &&
      typeof t.html === "string" &&
      typeof t.category === "string" &&
      VALID_CATEGORIES.has(t.category) &&
      Array.isArray(t.tags)
    );
  }).map((item) => ({
    ...item,
    category: item.category as TemplateCategory,
    local: true,
    date: typeof item.date === "string" ? item.date : new Date().toISOString(),
    description:
      typeof item.description === "string"
        ? item.description
        : "Template pribadi, tersimpan di browser ini.",
  }));
}

export function loadSavedIds(): string[] {
  const parsed = readJson<unknown>(STORAGE_KEYS.saved, []);
  if (!Array.isArray(parsed)) return [];
  return parsed.filter((id): id is string => typeof id === "string");
}

export function loadThemeMode(): ThemeMode {
  if (typeof window === "undefined") return "default";
  try {
    const stored = window.localStorage.getItem(STORAGE_KEYS.theme);
    return stored === "dark" ? "dark" : "default";
  } catch {
    return "default";
  }
}

export function persistThemeMode(mode: ThemeMode): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.theme, mode);
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}
