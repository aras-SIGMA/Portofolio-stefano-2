# Rencana Pengerjaan — Portfolio Admin

Keputusan final (dari diskusi):
- Backend: **Laravel 13 + SQLite**, di-host di **VPS**.
- Admin: **SPA React + TypeScript + Tailwind**, desktop-first (mobile menyusul), satu origin dengan API.
- Portofolio: tetap di **Vercel**, ambil konten dari API VPS saat runtime + cache + fallback ke `src/data/*`.
- Modul MVP: Profil, Project, Skill, Sertifikat, Copy i18n (ID/EN) + upload gambar ke disk VPS.
- Monitoring masuk MVP: analitik traffic & klik, alert error, laporan bulanan.
- Wording tetap "Terbuka untuk Magang" / "Open to Internship", default copy Indonesia + toggle EN.

## Struktur Repo

```
root/                      → portofolio (Vite + React, deploy Vercel)
  src/                     → kode portofolio
  admin/                   → aplikasi Laravel (API + DB + admin SPA)
    app/Http/Controllers/Api/...
    database/migrations|seeders/
    resources/js/          → SPA admin (React + TS + Tailwind)
    routes/api.php         → API admin & publik
  tasks/admin-plan.md      → dokumen ini
```

Vercel build tetap dari root; `admin/` dikecualikan lewat `.vercelignore`.

## Urutan Pengerjaan (vertical slice)

### Phase 0 — Fondasi (selesai)
- [x] Buat branch `develop` dari `main`.
- [x] Scaffold Laravel di `admin/`, install Sanctum (`install:api`), SQLite aktif.
- [x] Install React + TS + Vite plugin di `admin/`.
- [x] Tulis rencana ini.
- Verifikasi: `php artisan --version` jalan, `npm run build` di `admin/` jalan.

### Phase 1 — Auth + Data Model + Seed (selesai)
- [x] Migration & model: `profile` (singleton), `projects`, `skill_groups`, `certifications`, `copy_entries`.
- [x] Seeder: satu admin dari env (`ADMIN_EMAIL` / `ADMIN_PASSWORD`), konten dari `src/data/*` + `src/i18n.tsx` (lewat `scripts/export-admin-seed.mjs` → `admin/database/seeders/data/*.json`).
- [x] Endpoint auth Sanctum (session cookie): `POST /api/login`, `POST /api/logout`, `GET /api/user`.
- [x] Halaman login admin (React) + route guard.
- Verifikasi: `php artisan test` — 14 tes lulus (auth, seed idempotent, bentuk `/api/content`).

### Phase 2 — CRUD 5 Modul + Upload (selesai)
- [x] API admin (butuh auth): `GET/PUT /api/admin/profile`, CRUD `/api/admin/projects`, `/api/admin/skills`, `/api/admin/certifications`, `GET /api/admin/copy` + `PUT /api/admin/copy/{id}`.
- [x] `POST /api/admin/uploads` → simpan ke `storage/app/public/uploads`, validasi mime/ukuran, sajikan via `GET /uploads/{file}`.
- [x] UI admin desktop: sidebar + halaman Profil, Projects, Skills, Sertifikasi, Copy i18n (modal form, filter grup/cari, upload gambar).
- Verifikasi: `AdminCrudTest` lulus (CRUD, validasi URL `javascript:`/`ftp:` ditolak, upload non-gambar ditolak, path traversal 404).

### Phase 3 — Integrasi Portofolio (selesai)
- [x] `GET /api/content` (publik) → semua konten dalam bentuk yang sama dengan `src/data/*` + `copy`, dengan header CORS & cache 60 detik.
- [x] `ContentProvider` / `useContent` di portofolio: fetch API VPS (env `VITE_API_URL`), cache localStorage 5 menit, validasi & normalisasi payload, fallback ke data statis kalau gagal.
- [x] Semua 5 modul + copy i18n membaca `useContent`: Profil, Project, Skill, Sertifikasi, Copy ID/EN.
- [x] Update `vercel.json` CSP `connect-src`/`img-src` untuk domain API, dan `.env.example` root berisi `VITE_API_URL`.
- [x] Uji vertical slice Project dulu, lalu dipindah semua modul.
- Verifikasi: tambah project di admin → muncul di portofolio tanpa rebuild; API mati + cache dibersihkan → web tetap tampil dari fallback tanpa error UI.

## Cara Menjalankan Lokal (admin + portofolio terhubung)
1. `cd admin` lalu `php artisan migrate:fresh --seed` (sekali, atau setelah ubah seeder).
2. Terminal A (`admin/`): `php artisan serve --host=127.0.0.1 --port=8000` → API + admin SPA di `http://127.0.0.1:8000`.
3. Terminal B (`admin/`, opsional untuk hot reload UI admin): `npm run dev` → `http://localhost:5173`.
4. Di root, buat `.env.local` berisi `VITE_API_URL=http://127.0.0.1:8000` (sudah ada di mesin lokal; berkas ini gitignored).
5. Terminal C (root): `npm run dev:local` → portofolio di `http://127.0.0.1:5175`, langsung memakai konten dari admin.
6. Login admin pakai `ADMIN_EMAIL` / `ADMIN_PASSWORD` dari `admin/.env` (default lokal: `admin@local.test` / `admin12345`).
7. Opsional, agar scheduler (`analytics:prune`, `reports:monthly`) berjalan saat mode lokal: Terminal D (`admin/`) `php artisan schedule:work`.
8. Build produksi: `npm run build` di root (portofolio) dan di `admin/` (aset ke `admin/public/build`).

Catatan:
- Tanpa `.env.local` / `VITE_API_URL` kosong, portofolio otomatis memakai `src/data/*` + GitHub live (mode statis tanpa admin).
- Port 5175 dipilih agar tidak bentrok dengan Vite admin di 5173.
- Saat nanti pindah ke VPS: `SANCTUM_STATEFUL_DOMAINS` wajib berisi domain admin VPS dan `APP_URL` sesuai HTTPS; ganti `VITE_API_URL` di lingkungan Vercel ke domain tersebut.

### Phase 4 — Analitik + Alert (selesai)
- [x] Tabel `analytics_events` (`pageview` | `click` | `fallback`), `error_logs` (deduplikasi error terbuka + `occurrences`), dan `settings` (`analytics_retention_days`, default 90).
- [x] Endpoint publik: `POST /api/track` (rate limit 120/menit, validasi & sanitasi ketat), `POST /api/errors` (30/menit), `GET /api/health`, dengan CORS preflight via `admin/config/cors.php`.
- [x] Tracker ringan di portofolio (`src/lib/telemetry.ts` + `useTelemetry`): `fetch` `keepalive` + `credentials: omit` (kompatibel dengan `Access-Control-Allow-Origin: *`), pageview per hash, klik project & kontak, event fallback, serta tangkap `error`/`unhandledrejection`.
- [x] Agregasi ringkasan via query SQL saat baca + command `analytics:prune` terjadwal harian (pruning event lama & error selesai).
- [x] Dashboard admin: ringkasan 7/30/90 hari, grafik aktivitas, klik teratas, halaman teratas, fallback aktif, status API, dan daftar error dengan aksi "Tandai selesai". Alert error ke dashboard saja (sesuai keputusan).
- Verifikasi: `php artisan test` — 20 tes / 145 assertion lulus; E2E browser: klik project & kontak tercatat, error sengaja dipicu masuk daftar error dan bisa ditandai selesai.

### Phase 5 — Laporan Bulanan (selesai)
- [x] Tabel `monthly_reports` (`month` unik `YYYY-MM`, `markdown`, `csv`, `stats`).
- [x] Command `reports:monthly {month?}` (scheduler tanggal 1 pukul 01:00) → ringkasan bulan sebelumnya: pageview, klik, pengunjung unik, hari aktif, fallback, error, klik/alaman/error teratas; rincian harian di CSV (dengan BOM UTF-8 untuk Excel). Idempotent.
- [x] Endpoint admin: `GET /api/admin/reports`, `GET /api/admin/reports/{report}`, `POST /api/admin/reports/generate`, `GET /api/admin/reports/{report}/download?format=md|csv`.
- [x] Halaman Laporan di admin: pilih bulan, buat/perbarui laporan, lihat Markdown, unduh `.md` dan `.csv`.
- Verifikasi: `php artisan test` — 24 tes / 190 assertion lulus; E2E browser: laporan 2026-11 dibuat, tampil, dan unduhan `.md`/`.csv` terkonfirmasi.

### Phase 6 — Deploy VPS (ditunda)
- Dipakai di **mode lokal dulu** sampai domain admin VPS dibeli.
- Saat siap: dokumentasi setup VPS (PHP-FPM, Caddy/Nginx + HTTPS, `.env`, `php artisan migrate --seed`, cron scheduler, backup SQLite + uploads).
- Verifikasi checklist saat itu: login dari domain VPS, konten tampil di Vercel, laporan & alert jalan.

## Keputusan Teknis
- **Auth**: Sanctum cookie SPA (same-origin), satu akun admin, tanpa RBAC/2FA dulu.
- **Data awal**: di-seed dari konten yang sekarang, tidak input ulang.
- **Skill**: `skill_groups.skills` disimpan sebagai JSON array (cukup untuk satu user).
- **Copy i18n**: tabel `copy_entries` (`key`, `group`, `id_text`, `en_text`), satu baris per key.
- **Upload**: disk `public` Laravel, disajikan lewat route `/uploads/{filename}` (tanpa symlink).
- **Fallback**: semua fetch di portofolio wajib punya fallback statis.

## Yang Sengaja Belum Dikerjakan
- Admin versi mobile — desktop dulu.
- WYSIWYG editor — form + textarea.
- Multi-user/2FA, Postgres/Redis, realtime websocket.
- CMS commit-based (Decap) — bertentangan dengan syarat tanpa rebuild.

## Risiko
| Risiko | Mitigasi |
|---|---|
| VPS mati → konten tidak terbarui | Cache + fallback `src/data/*`, health check |
| Event analitik membengkak | Rate limit + pruning terjadwal (retensi ~90 hari) |
| SQLite korup | Backup file DB + uploads via cron |
| CSP Vercel blokir API | Update `connect-src` saat Phase 3 |
