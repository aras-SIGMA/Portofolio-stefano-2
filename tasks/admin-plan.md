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

## Cara Menjalankan Lokal (admin)
1. `cd admin`
2. `php artisan migrate:fresh --seed` (sekali, atau setelah ubah seeder)
3. Terminal A: `php artisan serve --host=127.0.0.1 --port=8000`
4. Terminal B: `npm run dev` → buka `http://localhost:5173`
5. Login pakai `ADMIN_EMAIL` / `ADMIN_PASSWORD` dari `admin/.env` (default lokal: `admin@local.test` / `admin12345`).
6. Build produksi: `npm run build` (aset ke `admin/public/build`).

Catatan: `SANCTUM_STATEFUL_DOMAINS` di `.env` produksi wajib berisi domain admin VPS (mis. `admin.domainkamu.com`), dan `APP_URL` sesuai domain HTTPS.

### Phase 4 — Analitik + Alert (Laravel)
- Tabel `analytics_events` (pageview + custom click) & `error_logs` + `settings` kecil.
- `POST /api/track` (publik, rate-limited, validasi ketat), tracker ringan di portofolio (`sendBeacon`).
- `POST /api/errors` + health check `GET /api/health`; scheduler agregasi + pruning event lama.
- Dashboard admin: ringkasan traffic, klik per project/kontak, daftar error terbaru, status API/GitHub fallback.
- Verifikasi: klik project tercatat di dashboard; error sengaja dipicu → masuk daftar error.

### Phase 5 — Laporan Bulanan
- Command Laravel `reports:monthly` (scheduler tanggal 1) → ringkasan bulan sebelumnya disimpan di `monthly_reports`.
- Halaman Laporan di admin: lihat/unduh Markdown.
- Verifikasi: jalankan command manual → laporan bulan berjalan sebelumnya muncul.

### Phase 6 — Deploy VPS
- Dokumentasi setup VPS: PHP-FPM, Caddy/Nginx + HTTPS, `.env`, `php artisan migrate --seed`, queue/cron scheduler, backup SQLite + uploads.
- `.vercelignore` di root; `.env.example` di admin & root.
- Verifikasi checklist: login dari domain VPS, konten tampil di Vercel, laporan & alert jalan.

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
