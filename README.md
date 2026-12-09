# CIVORA Frontend Web (Next.js 15 + Neo-Tactile Editorial)

Repositori frontend standalone untuk **CIVORA — Connected Civic Ecosystem** (Techcomfest 2027).  
Dibangun dengan **Next.js 15 App Router**, **Tailwind CSS v4**, **Framer Motion**, **Lenis**, **Leaflet**, dan **Recharts**, terhubung ke repositori backend Go terpisah (`civora-backend`).

## Menjalankan Secara Lokal

1. Pastikan backend Go (`civora-backend`) sudah berjalan di `http://localhost:8080`.
2. Siapkan environment & jalankan frontend:

```bash
cp .env.example .env.local
npm install
npm run dev
```

Buka **`http://localhost:3000`** di browser.

## Konfigurasi Koneksi Backend

Route proxy server-side Next.js (`src/app/api/v1/[...path]/route.ts` dan `src/app/uploads/[...path]/route.ts`) meneruskan seluruh permintaan `/api/v1/*` dan `/uploads/*` ke `API_INTERNAL_URL` (default `http://127.0.0.1:8080`), sehingga cookie autentikasi HTTP-only tetap bekerja aman lintas origin.

```env
API_INTERNAL_URL=http://127.0.0.1:8080
```

## Build Produksi & Docker

```bash
npm run build
docker build -t civora-frontend .
docker run -p 3000:3000 -e API_INTERNAL_URL=http://host.docker.internal:8080 civora-frontend
```

## Push ke GitHub Repo Baru

```bash
git remote add origin https://github.com/<username>/civora-frontend.git
git push -u origin main
```
