# Laman — Landing Page Library

Dashboard modern minimalis untuk menjelajahi, mem-preview (desktop, tablet, mobile), menginspeksi kode sumber, dan mengunduh template landing page. Mendukung **Default mode** (terang) dan **Dark mode**. **Family · Personal v1** adalah template pertama.

## Stack

- **Next.js 16 (App Router)** + **React 19** + **TypeScript**
- **Tailwind CSS v4** dengan semantic CSS variables untuk Default & Dark mode
- **Lucide React** icons

## Menjalankan

```sh
npm install
npm run dev
```

Buka `http://127.0.0.1:3000`. Dashboard utama ada di `/`; preview penuh template Family ada di `/family` (dan `/family.html` otomatis diarahkan ke `/family`).

```sh
npm run typecheck
npm run build
npm run start
```

## Struktur Utama

- `app/(dashboard)/`: Root layout dashboard dengan `ThemeProvider` (anti-FOUC) dan halaman utama `/`.
- `app/(preview)/`: Root layout terisolasi tanpa CSS reset global untuk preview `/family`.
- `components/`: Komponen UI dashboard (`Sidebar`, `Topbar`, `ThemeToggle`, `TemplateCard`, `TemplateInspectorModal`, `ImportTemplateModal`, `DashboardClient`, `FamilyPreviewClient`).
- `lib/`: Katalog template (`templates.ts`) dan utilitas `localStorage` bertipe (`storage.ts`).
- `types/`: Definisi tipe TypeScript (`template.ts`, `raw.d.ts`).
- `src/`: 18 section asli template Family (`Family.jsx`, `MediaPoster.jsx`, `family.css`, `sections/`).

## Source Viewer dan ZIP Family

Katalog di `lib/templates.ts` menunjuk ke cover, `source.json`, dan `family-react.zip` di `public/templates/family/`.

Setelah mengubah kode template atau aset Family, perbarui source viewer dan ZIP sebelum build:

```sh
npm run package:family
npm run build
```

## Koleksi Pribadi

Tombol **Tambah template** memungkinkan impor file `.html` mandiri (maksimal 1 MB) via klik atau drag-and-drop. Data disimpan secara lokal di browser (`localStorage`) dan preview HTML pribadi berjalan dalam iframe sandbox dengan CSP ketat.
