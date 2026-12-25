import type { TemplateItem } from "@/types/template";

export const LAMAN_TEMPLATES: TemplateItem[] = [
  {
    id: "plane",
    title: "Plane — Project Management",
    category: "SaaS",
    tags: ["SaaS", "AI", "Personal"],
    badge: "Baru",
    date: "2026-12-25",
    description: "Plane · 15 bagian asli · React + CSS · Personal v1",
    author: "Plane / 21st.dev",
    framework: "React + CSS",
    sectionsCount: 15,
    previewUrl: "/plane",
    cover: "/templates/plane/cover.png",
    sourceUrl: "/templates/plane/source.json",
    downloadUrl: "/templates/plane/plane-react.zip",
    html: "",
  },
  {
    id: "family",
    title: "Family — Crypto Wallet",
    category: "Personal",
    tags: ["Personal", "Animated"],
    badge: "Template pertama",
    date: "2026-12-24",
    description: "Family · 18 bagian asli · React + CSS · Personal v1",
    author: "Family / 21st.dev",
    framework: "React + CSS",
    sectionsCount: 18,
    previewUrl: "/family",
    cover: "/templates/family/cover.png",
    sourceUrl: "/templates/family/source.json",
    downloadUrl: "/templates/family/family-react.zip",
    html: "",
  },
];

/**
 * Wraps user-imported HTML with a strict Content-Security-Policy so local previews
 * cannot execute scripts, submit forms, navigate the parent, or load external resources.
 */
export function buildSandboxedPreviewHtml(html: string): string {
  return `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:; form-action 'none'; base-uri 'none'">${html}`;
}
