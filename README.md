# CIVORA Frontend Web (Next.js 15 · Neo-Tactile Editorial)

> **Connected Civic Ecosystem** — Repositori frontend web standalone untuk **CIVORA** (Techcomfest 2027 · Smart Governance & Public Service).  
> Backend pendamping (Go): **[faridmarufprabowo2021/civora-backend](https://github.com/faridmarufprabowo2021/civora-backend)**

## Ringkasan

Antarmuka web CIVORA dibangun dengan sistem desain **Neo-Tactile Editorial** (dark-forest `#112822`, electric lime `#D6EE30`, border ink `2px` dengan *tactile offset shadow*, animasi **Framer Motion** + **Lenis**, tipografi self-hosted **Bricolage Grotesque**, **IBM Plex Sans**, **JetBrains Mono**, dan **Caveat**), responsif penuh dari desktop `1440px` hingga mobile `390px` (dilengkapi *floating bottom dock* & *bottom-sheet drawer*).

## Fitur Utama

- **Landing Page Interaktif (`/`):** Hero grid dark-forest + 4 kartu alur kerja miring terkoneksi, *Role Scenario Switcher* 3 peran, komparasi *Portal Konvensional vs Action Network*, *Split 6-Module Explorer*, peta Leaflet Semarang live, serta slider perbandingan *Before/After*.
- **Portal Publik:**
  - `/issues` & `/issues/[id]` — Peta laporan map-first OpenStreetMap, dukungan warga, komentar, dan timeline audit kronologis.
  - `/community` — Direktori komunitas/kampus terverifikasi & peluang relawan Action Network.
  - `/voice` — Aspirasi & usulan pembangunan warga (1-akun-1-suara).
  - `/services` — Direktori layanan publik dengan sumber & tanggal verifikasi.
  - `/transparency` — Feed akuntabilitas, slider *Before/After*, grafik **Recharts**, dan ekspor CSV UTF-8.
  - `/login` & `/register` — Autentikasi lengkap dengan **Akun Demo Multi-Role 1-Klik**.
- **Workspace Dashboard (`/dashboard/*`):**
  - Sidebar vertikal *collapsible rail* (`248px ↔ 76px`) berikon pastel taktil + **Command Palette (`⌘K` / `Ctrl+K`)**.
  - Mobile app-feel: header minimalis + **Floating Bottom Dock 5-slot** (tombol tengah limau `+ Lapor`) + *Bottom-Sheet Drawer*.
  - Halaman terintegrasi: Beranda (bento spotlight + tombol acak *Pilihkan buatku* + kartu polkadot), Lapor Baru (peta pemilih koordinat + radar duplikat 400m + Smart Triage), Kelola Laporan, Action Network, CIVORA Voice, Organisasi, Notifikasi, Paspor & Profil (5 stempel kontribusi dinamis), dan Panel Admin.

## Tech Stack

- **Framework:** Next.js 15 (App Router) + React 19 + TypeScript
- **Styling:** Tailwind CSS v4 + Design Tokens CSS (`src/app/tokens.css`, WCAG AA/AAA terverifikasi)
- **Animasi & Scroll:** Framer Motion (`MotionConfig reducedMotion="user"`), Lenis, GSAP
- **Visualisasi & Peta:** Leaflet + OpenStreetMap, Recharts
- **Ikon & Font Self-Hosted:** Lucide React (`strokeWidth: 2.4`), `@fontsource/bricolage-grotesque`, `@fontsource/ibm-plex-sans`, `@fontsource/jetbrains-mono`, `@fontsource/caveat`

## Menjalankan Secara Lokal

1. Jalankan terlebih dahulu backend Go dari **[civora-backend](https://github.com/faridmarufprabowo2021/civora-backend)** di `http://localhost:8080`.
2. Clone & jalankan frontend:

```bash
git clone https://github.com/faridmarufprabowo2021/civora-frontend.git
cd civora-frontend
cp .env.example .env.local
npm install
npm run dev
```

Buka **`http://localhost:3000`** di browser.

## Variabel Environment

| Variabel | Default | Keterangan |
| --- | --- | --- |
| `API_INTERNAL_URL` | `http://127.0.0.1:8080` | Alamat server `civora-backend` yang dituju route proxy `/api/v1/*` dan `/uploads/*` |
| `NEXT_PUBLIC_STATIC_DEMO` | `false` | Set `true` jika ingin menjalankan mode static demo browser tanpa backend Go |

## Build Produksi & Docker

```bash
# Type-check & production build
npx tsc --noEmit
npm run build

# Container Docker
docker build -t civora-frontend .
docker run -p 3000:3000 -e API_INTERNAL_URL=http://host.docker.internal:8080 civora-frontend
```

## Akun Demo 1-Klik (`/login`, Password: `civora2027`)

- **Warga:** `warga@civora.id`
- **Komunitas Terverifikasi:** `komunitas@civora.id`
- **Mitra Instansi (Simulasi):** `dinas@civora.id`
- **Administrator:** `admin@civora.id`
