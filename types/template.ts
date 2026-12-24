export const TEMPLATE_CATEGORIES = [
  "Semua",
  "Personal",
  "SaaS",
  "Agency",
  "Portfolio",
  "Startup",
  "E-commerce",
] as const;

export type TemplateCategoryFilter = (typeof TEMPLATE_CATEGORIES)[number];
export type TemplateCategory = Exclude<TemplateCategoryFilter, "Semua">;

export type SortOption = "curated" | "newest" | "name";
export type ViewMode = "all" | "saved";
export type LayoutMode = "grid" | "list";
export type ThemeMode = "default" | "dark";

export interface TemplateItem {
  id: string;
  title: string;
  category: TemplateCategory;
  tags: string[];
  badge?: string;
  date: string;
  description: string;
  author?: string;
  framework?: string;
  sectionsCount?: number;
  previewUrl?: string;
  cover?: string;
  sourceUrl?: string;
  downloadUrl?: string;
  html: string;
  local?: boolean;
}
