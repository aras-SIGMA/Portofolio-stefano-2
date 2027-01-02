import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { useContent } from "./context/ContentContext";

export type Lang = "id" | "en";

const id = {
  "nav.home": "Home",
  "nav.about": "About",
  "nav.projects": "Projects",
  "nav.skills": "Skills",
  "nav.certifications": "Certification",
  "nav.github": "GitHub",
  "nav.contact": "Contact",
  "nav.openMenu": "Buka menu",
  "nav.toggleLang": "Ganti bahasa ke Inggris",

  "hero.badge": "Terbuka untuk Bekerja",
  "hero.tagline":
    "Siswa RPL yang membangun produk web & mobile — dari ide, desain, sampai deploy.",
  "hero.viewProjects": "Lihat Project",
  "hero.contactMe": "Hubungi Saya",

  "about.title": "Tentang Saya",
  "about.p1":
    "Halo, saya Stefano — siswa Rekayasa Perangkat Lunak dari Depok. Saya suka mengubah ide menjadi aplikasi yang benar-benar bisa dipakai, dari web hingga mobile.",
  "about.p2":
    "Saya fokus di frontend (React, Flutter) namun juga membangun backend sendiri (Node.js/Express) untuk project pribadi. Saat ini saya sedang mencari kesempatan magang untuk belajar langsung di lingkungan industri, berkontribusi pada produk nyata, dan mempercepat pertumbuhan saya sebagai developer.",
  "about.name": "Nama",
  "about.location": "Lokasi",
  "about.status": "Status",
  "about.focus": "Fokus",
  "about.focusValue": "Web · Mobile · Full-stack",

  "projects.title": "Project & Karya",
  "projects.subtitle":
    "Setiap project bercerita: masalah nyata, apa yang dibangun, dan hasilnya. Screenshot asli, tautan langsung ke demo atau file instalasi.",
  "projects.story": "Masalah → Dibangun → Hasil",
  "projects.problem": "Masalah",
  "projects.solution": "Dibangun",
  "projects.result": "Hasil",
  "projects.viewCase": "Lihat studi kasus",
  "projects.more": "Karya Lainnya",
  "projects.featured": "Featured",
  "projects.demo": "Live Demo",
  "projects.download": "Download",
  "projects.downloadApk": "Download APK",
  "projects.downloadExe": "Download EXE",
  "projects.repo": "Source",
  "projects.detail": "Lihat detail",
  "projects.close": "Tutup",
  "projects.noImage": "Belum ada screenshot",
  "projects.scrollLeft": "Geser ke kiri",
  "projects.scrollRight": "Geser ke kanan",
  "projects.fallbackDesc": "Project pribadi — lihat repo untuk detail.",
  "projects.otherLang": "Lainnya",

  "skills.title": "Keahlian",
  "skills.all": "Semua",
  "skills.frontend": "Frontend",
  "skills.mobile": "Mobile",
  "skills.backend": "Backend",
  "skills.other": "Bahasa & Lainnya",

  "certs.title": "Sertifikasi & Training",
  "certs.subtitle":
    "Klik sertifikat untuk melihat gambar ukuran penuh dan tautan verifikasi.",
  "certs.all": "Semua",
  "certs.view": "Lihat sertifikat",
  "certs.verify": "Verifikasi",
  "certs.close": "Tutup",
  "certs.prev": "Sebelumnya",
  "certs.next": "Berikutnya",
  "certs.noImage": "Gambar belum tersedia",

  "github.title": "Kontribusi & Statistik",
  "github.repos": "Public Repos",
  "github.followers": "Followers",
  "github.focus": "Fokus",
  "github.status": "Status",
  "github.focusValue": "Web & Mobile",
  "github.statusValue": "Terbuka untuk Bekerja",
  "github.lastYear": "kontribusi setahun terakhir",
  "github.sample": "contoh data — menunggu GitHub",

  "contact.title": "Mari Terhubung",
  "contact.subtitle":
    "Terbuka untuk kesempatan magang, kolaborasi project, atau sekadar diskusi seputar web & mobile development.",

  "footer.work": "Work",
  "footer.social": "Social",
  "footer.contact": "Contact",
  "footer.backToTop": "Back to top ↑",

  "loader.aria": "Memuat portofolio",

  "theme.disableDark": "Matikan dark mode",
  "theme.enableDark": "Aktifkan dark mode",

  "profile.statusFull": "Siswa Rekayasa Perangkat Lunak · Terbuka untuk Bekerja",
  "profile.statusShort": "Terbuka untuk Bekerja",
} as const;

export type TKey = keyof typeof id;

const en: Record<TKey, string> = {
  "nav.home": "Home",
  "nav.about": "About",
  "nav.projects": "Projects",
  "nav.skills": "Skills",
  "nav.certifications": "Certification",
  "nav.github": "GitHub",
  "nav.contact": "Contact",
  "nav.openMenu": "Open menu",
  "nav.toggleLang": "Switch language to Indonesian",

  "hero.badge": "Open to Work",
  "hero.tagline":
    "A software engineering student building web & mobile products — from idea, design, to deployment.",
  "hero.viewProjects": "View Projects",
  "hero.contactMe": "Contact Me",

  "about.title": "About Me",
  "about.p1":
    "Hi, I'm Stefano — a software engineering student from Depok. I love turning ideas into applications people can actually use, from web to mobile.",
  "about.p2":
    "I focus on frontend (React, Flutter) while also building my own backends (Node.js/Express) for personal projects. Right now I'm looking for an internship to learn directly in a real industry environment, contribute to real products, and accelerate my growth as a developer.",
  "about.name": "Name",
  "about.location": "Location",
  "about.status": "Status",
  "about.focus": "Focus",
  "about.focusValue": "Web · Mobile · Full-stack",

  "projects.title": "Projects & Work",
  "projects.subtitle":
    "Every project tells a story: the real problem, what was built, and the outcome. Real screenshots and direct links to the live demo or installer.",
  "projects.story": "Problem → Built → Outcome",
  "projects.problem": "Problem",
  "projects.solution": "Built",
  "projects.result": "Outcome",
  "projects.viewCase": "View case study",
  "projects.more": "More Work",
  "projects.featured": "Featured",
  "projects.demo": "Live Demo",
  "projects.download": "Download",
  "projects.downloadApk": "Download APK",
  "projects.downloadExe": "Download EXE",
  "projects.repo": "Source",
  "projects.detail": "View details",
  "projects.close": "Close",
  "projects.noImage": "No screenshot yet",
  "projects.scrollLeft": "Scroll left",
  "projects.scrollRight": "Scroll right",
  "projects.fallbackDesc": "Personal project — see the repo for details.",
  "projects.otherLang": "Other",

  "skills.title": "Skills",
  "skills.all": "All",
  "skills.frontend": "Frontend",
  "skills.mobile": "Mobile",
  "skills.backend": "Backend",
  "skills.other": "Languages & Others",

  "certs.title": "Certifications & Training",
  "certs.subtitle":
    "Click a certificate to view the full-size image and its verification link.",
  "certs.all": "All",
  "certs.view": "View certificate",
  "certs.verify": "Verify",
  "certs.close": "Close",
  "certs.prev": "Previous",
  "certs.next": "Next",
  "certs.noImage": "Image not available",

  "github.title": "Contributions & Stats",
  "github.repos": "Public Repos",
  "github.followers": "Followers",
  "github.focus": "Focus",
  "github.status": "Status",
  "github.focusValue": "Web & Mobile",
  "github.statusValue": "Open to Work",
  "github.lastYear": "contributions in the last year",
  "github.sample": "sample data — waiting for GitHub",

  "contact.title": "Let's Connect",
  "contact.subtitle":
    "Open to internship opportunities, project collaboration, or just a chat about web & mobile development.",

  "footer.work": "Work",
  "footer.social": "Social",
  "footer.contact": "Contact",
  "footer.backToTop": "Back to top ↑",

  "loader.aria": "Loading portfolio",

  "theme.disableDark": "Turn off dark mode",
  "theme.enableDark": "Turn on dark mode",

  "profile.statusFull": "Software Engineering Student · Open to Work",
  "profile.statusShort": "Open to Work",
};

const dict: Record<Lang, Record<TKey, string>> = { id, en };

function initialLang(): Lang {
  const stored = localStorage.getItem("lang");
  return stored === "en" || stored === "id" ? stored : "en";
}

const LangCtx = createContext<{
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (k: TKey) => string;
}>({ lang: "en", setLang: () => {}, t: (k) => en[k] });

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(initialLang);
  const { copy } = useContent();

  useEffect(() => {
    localStorage.setItem("lang", lang);
    document.documentElement.lang = lang;
  }, [lang]);

  const t = (k: TKey) => copy[lang][k] ?? dict[lang][k];
  return (
    <LangCtx.Provider value={{ lang, setLang, t }}>
      {children}
    </LangCtx.Provider>
  );
}

export function useI18n() {
  return useContext(LangCtx);
}
