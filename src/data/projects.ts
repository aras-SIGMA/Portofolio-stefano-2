export interface Project {
  name: string;
  description: string;
  problem?: string | null;
  solution?: string | null;
  result?: string | null;
  language: string;
  demo?: string;
  download_url?: string | null;
  platform?: "web" | "android" | "desktop" | null;
  repo: string;
  featured?: boolean;
  thumbnail?: string | null;
  sort_order?: number;
}

/** Fallback statis — dipakai jika GitHub API gagal / rate-limited. */
export const fallbackProjects: Project[] = [
  {
    name: "Cleano",
    description:
      "Smart Laundry POS & pelacakan order: portal kasir (omzet, POS, estafet mesin) dan portal pelanggan (QR member, poin, voucher) dalam satu aplikasi Flutter.",
    problem:
      "Laundry kasir dan pelanggan terpisah: order, status mesin, poin, dan voucher sulit dipantau dari satu tempat.",
    solution:
      "Satu aplikasi Flutter dengan portal kasir (POS, omzet, estafet mesin, laporan CSV/PDF) dan portal pelanggan (QR member, pelacakan cucian, poin, voucher), didukung REST API Laravel 12.",
    result:
      "Integritas transaksi ditegakkan di database MySQL: harga terkunci, voucher sekali pakai, poin idempoten, dan 456 asersi lulus di 10 suite backend.",
    language: "Flutter / Laravel",
    repo: "https://github.com/aras-SIGMA/Cleano-",
    platform: "android",
    featured: true,
    thumbnail: "/screenshots/cleano.webp",
  },
  {
    name: "Picflow",
    description:
      "Platform kurasi fotografi dengan kalibrasi warna sRGB, ekstraksi metadata EXIF otomatis, dan sistem kritik konstruktif 4 pilar.",
    problem:
      "Media sosial konvensional menurunkan resolusi foto, mengabaikan kalibrasi warna sRGB, dan tidak menyediakan kritik fotografi yang terstruktur.",
    solution:
      "Kurasi foto dengan ekstraksi EXIF otomatis, pengiriman gambar multi-resolusi adaptif, histogram RGB, dan kritik 4 pilar (komposisi, pencahayaan, warna & tone, konsep & naratif).",
    result:
      "Fotografer mempublikasikan portofolio dengan metadata optik lengkap, menerima skor per pilar beserta saran perbaikan, dan memantau performa lewat creator dashboard.",
    language: "Next.js / Express",
    repo: "https://github.com/aras-SIGMA/Picflow",
    featured: true,
    thumbnail: "/screenshots/picflow.webp",
  },
  {
    name: "Dinely",
    description:
      "Platform web multi-tenant untuk UMKM kuliner: website menu digital per usaha lewat subdomain dinamis, dashboard terpusat, dan pemesanan sederhana.",
    problem:
      "UMKM kuliner mengelola menu, harga, dan pesanan dari banyak kanal terpisah; pemilik mikro kesulitan membuat dan merawat website sendiri.",
    solution:
      "Satu basis kode multi-tenant: tiap usaha mendapat website menu digital lewat subdomain dinamis, dashboard terpusat, alur pesanan berstatus, dan aktivasi paket otomatis via webhook Midtrans.",
    result:
      "Perubahan menu cukup dilakukan sekali di dashboard dan langsung tampil di website tenant; isolasi data antar-usaha dijaga lewat Row Level Security Supabase.",
    language: "Svelte / Supabase",
    demo: "https://dinely-blush.vercel.app",
    repo: "https://github.com/aras-SIGMA/Dinely",
    featured: true,
    thumbnail: "/screenshots/dinely.webp",
  },
  {
    name: "Vivilia Blog App",
    description:
      "Aplikasi blog management: Flutter + Node.js Express, autentikasi JWT, CRUD artikel, kategori, dan pencarian.",
    problem:
      "Aplikasi blog sederhana butuh pemisahan akses yang jelas agar penulis hanya dapat mengubah artikel miliknya sendiri.",
    solution:
      "Flutter + Node.js Express dengan autentikasi JWT, penyimpanan token di Shared Preferences, validasi Zod, hashing bcrypt, dan pengecekan ownership saat edit atau hapus artikel.",
    result:
      "User dapat mendaftar, login, membaca dan mencari artikel, serta mengelola artikel miliknya saja, lengkap dengan kategori dan pilihan tema terang/gelap.",
    language: "Flutter / Node.js",
    repo: "https://github.com/aras-SIGMA/Vivilia-Blog-App_mobileApp-",
    platform: "android",
    featured: true,
    thumbnail: "/screenshots/vivilia.webp",
  },
  {
    name: "AI Rock Paper Scissors",
    description:
      "HandTrack — deteksi gerakan tangan real-time di browser untuk Batu, Kertas, Gunting memakai MediaPipe Hands.",
    problem:
      "Bermain Batu, Kertas, Gunting lewat webcam butuh pengenalan gestur yang stabil tanpa mengirim video ke server.",
    solution:
      "MediaPipe Hand Landmarker (21 titik sendi) di browser lewat Vite + TypeScript, klasifikasi geometri per jari, overlay skeleton, dan stabilisasi rolling majority-vote buffer.",
    result:
      "Gestur dikenali real-time dengan validasi satu tangan, indikator keyakinan dan status jari, serta mini game melawan bot; model AI dan WASM berjalan lokal tanpa CDN saat runtime.",
    language: "TypeScript / MediaPipe",
    demo: "https://ai-rps-ten.vercel.app",
    repo: "https://github.com/aras-SIGMA/AI_RPS",
    thumbnail: "/screenshots/ai-rps.webp",
  },
  {
    name: "Dompet Rumah",
    description:
      "Aplikasi keuangan keluarga untuk membagi gaji ke amplop belanja, tagihan, dan uang saku anak; pencatatan transaksi bareng di Flutter dan web.",
    problem:
      "Alokasi uang keluarga tidak jelas dan sering memicu debat soal pengeluaran; koreksi pencatatan kerap menghapus riwayat lama.",
    solution:
      "Gaji dipotong tabungan di awal bulan lalu dibagi ke amplop belanja, tagihan, sekolah, jajan, dan kas kecil; tiap anggota punya akun sendiri dengan alokasi orang tua dan uang saku anak, sementara koreksi ditambahkan sebagai entri baru.",
    result:
      "Aktif dipakai keluarga di Android (Flutter), web (Svelte), dan Supabase dengan RLS; seluruh riwayat pengeluaran tetap utuh dan bisa dipantau bersama.",
    language: "Flutter / Svelte / Laravel",
    repo: "https://github.com/aras-SIGMA/DompetRumah",
    platform: "android",
    thumbnail: "/screenshots/dompet-rumah.webp",
  },
  {
    name: "Reamy",
    description:
      "Perpustakaan baca local-first untuk buku, komik, manga, dan manhwa: berkas CBZ/EPUB tetap di perangkat, rak lokal, dan metadata dari Laravel.",
    problem:
      "Pembaca EPUB dan komik/manga/manhwa CBZ harus berpindah aplikasi, posisi baca tidak terpusat, dan koleksi tidak boleh dikirim ke server.",
    solution:
      "File tetap di perangkat dan diparse lokal (Dart untuk APK, TypeScript untuk web/desktop); Laravel hanya menyediakan REST API metadata dari Open Library, MangaDex, dan ComicVine.",
    result:
      "Satu rak baca untuk empat format dengan progres tersimpan di SQLite/IndexedDB dan reader yang menyesuaikan format; APK release sudah dibangun dan 57 tes backend (410 assertion) lulus.",
    language: "Flutter / SvelteKit / Laravel",
    repo: "https://github.com/aras-SIGMA/Reamy",
    platform: "android",
    thumbnail: "/screenshots/reamy.webp",
  },
  {
    name: "Notespace",
    description:
      "Dashboard pencatatan modular berbasis Vanilla JavaScript, Web Components, Webpack 5, dan RESTful Notes API v2.",
    problem:
      "Membangun dashboard catatan yang modular dan responsif tanpa framework berat sambil tetap tersinkron penuh dengan REST API.",
    solution:
      "Vanilla JavaScript + W3C Web Components kustom (<app-bar>, <note-input>, <note-item>) dan Webpack 5, terhubung ke RESTful Notes API v2 untuk create, read, archive, dan delete.",
    result:
      "Sinkronisasi asinkron lengkap dengan loading indicator, validasi real-time, alur arsip dengan badge counter, animasi bertahap, dan grid responsif mulai 320px.",
    language: "JavaScript / Webpack",
    repo: "https://github.com/aras-SIGMA/Notespace",
    thumbnail: "/screenshots/notespace.webp",
  },
  {
    name: "ShutterCycle",
    description:
      "Website bertema fotografi dengan galeri responsif dan tata letak berbasis CSS.",
    problem:
      "Membutuhkan etalase fotografi berbasis web yang ringan dengan katalog, pencarian, dan keranjang tanpa framework berat.",
    solution:
      "Halaman HTML/CSS/JS dengan tata letak responsif, bar pencarian, kategori, navigasi keranjang, dan data katalog dari produk.json.",
    result:
      "Etalase dapat diakses langsung lewat demo web dengan tampilan yang menyesuaikan ukuran layar.",
    language: "HTML / CSS / JS",
    demo: "https://shutter-cycle.vercel.app",
    repo: "https://github.com/aras-SIGMA/ShutterCycle-",
    thumbnail: "/screenshots/shuttercycle.webp",
  },
];
