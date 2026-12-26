export interface Project {
  name: string;
  description: string;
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
    language: "Flutter / Laravel",
    repo: "https://github.com/aras-SIGMA/Cleano-",
    featured: true,
    thumbnail: "/screenshots/cleano.webp",
  },
  {
    name: "Picflow",
    description:
      "Platform kurasi fotografi dengan kalibrasi warna sRGB, ekstraksi metadata EXIF otomatis, dan sistem kritik konstruktif 4 pilar.",
    language: "Next.js / Express",
    repo: "https://github.com/aras-SIGMA/Picflow",
    featured: true,
    thumbnail: "/screenshots/picflow.webp",
  },
  {
    name: "Dinely",
    description:
      "Platform web multi-tenant untuk UMKM kuliner: website menu digital per usaha lewat subdomain dinamis, dashboard terpusat, dan pemesanan sederhana.",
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
    language: "Flutter / Node.js",
    repo: "https://github.com/aras-SIGMA/Vivilia-Blog-App_mobileApp-",
    featured: true,
    thumbnail: "/screenshots/vivilia.webp",
  },
  {
    name: "AI Rock Paper Scissors",
    description:
      "HandTrack — deteksi gerakan tangan real-time di browser untuk Batu, Kertas, Gunting memakai MediaPipe Hands.",
    language: "TypeScript / MediaPipe",
    demo: "https://ai-rps-ten.vercel.app",
    repo: "https://github.com/aras-SIGMA/AI_RPS",
    thumbnail: "/screenshots/ai-rps.webp",
  },
  {
    name: "QR Code Generator",
    description:
      "Generator QR code dari teks atau URL langsung di browser dengan JavaScript murni.",
    language: "HTML / CSS / JS",
    repo: "https://github.com/aras-SIGMA/QR-Code-Generator",
    thumbnail: "/screenshots/qr-code-generator.webp",
  },
  {
    name: "Crud Produk",
    description:
      "CRUD data produk dengan Next.js App Router dan MySQL (Aiven), lengkap dengan kategori dan API route.",
    language: "Next.js / MySQL",
    demo: "https://crud-produk.vercel.app",
    repo: "https://github.com/aras-SIGMA/Crud-Produk",
    thumbnail: "/screenshots/crud-produk.webp",
  },
  {
    name: "Notespace",
    description:
      "Dashboard pencatatan modular berbasis Vanilla JavaScript, Web Components, Webpack 5, dan RESTful Notes API v2.",
    language: "JavaScript / Webpack",
    repo: "https://github.com/aras-SIGMA/Notespace",
    thumbnail: "/screenshots/notespace.webp",
  },
  {
    name: "ShutterCycle",
    description:
      "Website bertema fotografi dengan galeri responsif dan tata letak berbasis CSS.",
    language: "HTML / CSS / JS",
    demo: "https://shutter-cycle.vercel.app",
    repo: "https://github.com/aras-SIGMA/ShutterCycle-",
    thumbnail: "/screenshots/shuttercycle.webp",
  },
];
