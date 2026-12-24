# Laman — Landing Page Library

Galeri template dengan pencarian, kategori, bookmark, preview desktop/mobile, pemilih file kode, salin kode, dan download. **Family · Personal v1** adalah template pertama.

## Menjalankan

```sh
npm install
npm run dev
```

Buka alamat lokal dari Vite. Galeri ada di `/`; preview lengkap di `/family.html`.

```sh
npm run build
npm run preview
```

Deploy seluruh folder `dist` ke hosting statis. Proyek memakai React 19 dan Vite 6. Halaman Family tidak memakai CSS reset global.

## Family

Sumber: https://21st.dev/community/sites/family.co dan https://family.co/. Seluruh isi `src/section/` dari 18 ZIP dipindahkan ke `src/sections/<nama>/`; scaffold setiap ZIP tidak dipakai. Branding Family dipertahankan.

- `src/Family.jsx`: 18 komponen dalam urutan asli beserta wrapper tersendiri.
- `src/sections/`: semua JSX, CSS, JSON, SVG, dan HTML dari tangkapan.
- CSS memakai `@scope`; selector dokumen menjadi `:scope`. Nama keyframe dan font unik per bagian. Wrapper memakai `isolation: isolate`.
- Import `?raw` ditangani Vite. Gambar dan font ada di `public/family-assets/`.
- Rekaman video eksternal tidak dimuat. Poster asli digunakan; layar aktivitas memakai screenshot yang disediakan. Modal video menautkan ke situs Family. Animasi CSS/JavaScript tetap aktif. Hasil bukan salinan pixel-perfect dari frame video/animasi pada screenshot.

Periksa bagian tertentu melalui `/family.html?section=explore-ethereum`, menggunakan nama folder bagian.

## Source viewer dan ZIP

`templates.js` adalah katalog. Family menunjuk ke preview, cover, `source.json`, dan `family-react.zip` di `public/templates/family/`.

Setelah mengubah kode template atau aset, perbarui source viewer dan ZIP sebelum build:

```sh
python scripts/package-family.py
npm run build
```

ZIP berisi proyek React + Vite mandiri, 18 bagian, dan aset lokal. Ekstrak, lalu jalankan `npm install` dan `npm run dev`. Hak branding/aset tetap pada pemilik asli; paket tidak memberikan lisensi baru atas materi tersebut.

## Koleksi pribadi

Tombol **Tambah template** mengimpor HTML mandiri, maksimal 1 MB. Impor dan bookmark memakai localStorage di browser ini. Preview HTML pribadi membatasi skrip/sumber eksternal; gunakan CSS inline dan gambar data URI. Download untuk cadangan sebelum menghapus data browser.

Belum ada akun, backend, unggah publik, atau sinkronisasi perangkat. Tambahkan entri katalog dan aset ke repository untuk menerbitkan template bagi semua pengunjung.

## Verifikasi

Pemeriksaan browser meliputi 18 section, aset gambar, error JavaScript, pencarian, Personal, bookmark, source viewer, ZIP, preview mobile, FAQ, serta dialog platform. Galeri dan Family diuji pada lebar 390 px tanpa overflow horizontal.

`check-family.mjs`, `compare-family.mjs`, dan `test-library.mjs` dalam `scripts/` memakai Chrome debugging lokal port 9222 dan dev server port 5174. Pemeriksaan visual membutuhkan screenshot asli di `.family-reference/`; hasil tes di `.family-check/`. Kedua folder diabaikan Git. Skrip migrasi/aset dipakai saat integrasi awal, bukan saat menjalankan aplikasi.
