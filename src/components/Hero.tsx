import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useContent } from "../context/ContentContext";
import { useI18n } from "../i18n";
import { useIsMobile } from "../hooks/useIsMobile";
import { useTypewriter } from "../hooks/useTypewriter";
import { InteractiveGrid } from "./ui/interactive-grid";
import { OrbitRing } from "./ui/OrbitRing";
import AnimatedContent from "./motion/AnimatedContent";

const PREVIEW_THUMBS = [
  "/screenshots/cleano.webp",
  "/screenshots/picflow.webp",
  "/screenshots/dinely.webp",
];

export default function Hero() {
  const { profile, projects } = useContent();
  const { lang, t } = useI18n();
  const typed = useTypewriter(profile.roles);
  const isMobile = useIsMobile();
  const prefersReduced = Boolean(useReducedMotion());
  const ref = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const orbY = useTransform(
    scrollYProgress,
    [0, 1],
    [0, isMobile || prefersReduced ? 0 : -64],
  );

  const shippedCount = Math.max(projects.length, 9);

  return (
    <section
      ref={ref}
      id="home"
      className="relative flex min-h-[calc(100vh-64px)] w-full flex-col justify-between overflow-hidden pb-10 pt-8 sm:pb-14 sm:pt-12"
    >
      {/* Background: grid interaktif full-bleed mengikuti pointer */}
      <InteractiveGrid
        cellSize={isMobile ? 60 : 44}
        className="text-text-main opacity-55 dark:opacity-75 [mask-image:radial-gradient(90%_75%_at_50%_42%,white,transparent)]"
      />

      {/* Glow tonal lembut di belakang centerpiece */}
      <motion.div
        style={{ y: orbY }}
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-accent-soft opacity-80 blur-3xl dark:bg-primary/15 sm:h-96 sm:w-96"
      />

      <div className="relative mx-auto flex w-full max-w-page flex-1 flex-col items-center justify-center px-4 sm:px-6">
        {/* Blok Headline Editorial Terpusat */}
        <AnimatedContent
          trigger="mount"
          distance={40}
          duration={0.8}
          ease="power3.out"
          stagger={0.09}
          className="relative z-10 mx-auto max-w-3xl text-center"
        >
          <h1 className="font-display text-4xl font-semibold leading-[1.08] tracking-tight text-text-main sm:text-6xl lg:text-[4.25rem]">
            <span className="block">{profile.name}</span>
            <span className="mt-1 block font-normal italic text-text-muted">
              {typed}
              <span
                aria-hidden="true"
                className="ml-1 inline-block h-[0.75em] w-[2px] animate-pulse bg-primary align-middle"
              />
            </span>
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-text-muted sm:mt-5 sm:text-base">
            {t("hero.tagline")}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 sm:mt-7">
            <a
              href="#projects"
              className="inline-flex touch-manipulation items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-contrast transition-all duration-200 hover:-translate-y-0.5 hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:scale-[0.98]"
            >
              {t("hero.viewProjects")}
              <svg
                width="14"
                height="14"
                viewBox="0 0 12 12"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M1.5 6h9M7 2.5L10.5 6 7 9.5" />
              </svg>
            </a>
            <a
              href="#contact"
              className="inline-flex touch-manipulation items-center gap-2 rounded-full border border-surface-border bg-surface-card px-6 py-3 text-sm font-medium text-text-main backdrop-blur-xs transition-all duration-200 hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:scale-[0.98]"
            >
              {t("hero.contactMe")}
            </a>
          </div>
        </AnimatedContent>

        {/* Centerpiece: 3D Cylindrical Orbit + Portrait + Floating Cards & Connector Lines */}
        <div className="relative mt-2 w-full max-w-5xl sm:mt-4">
          {/* Garis konektor lengkung + pulsa animasi (xl+) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1024 440"
            className="pointer-events-none absolute inset-0 hidden size-full overflow-visible xl:block"
          >
            <path
              d="M156 172 C156 246 218 296 346 306"
              fill="none"
              stroke="var(--color-surface-border)"
              strokeWidth="1.2"
            />
            <path
              d="M868 206 C866 266 808 308 678 318"
              fill="none"
              stroke="var(--color-surface-border)"
              strokeWidth="1.2"
            />
            <path
              d="M156 172 C156 246 218 296 346 306"
              fill="none"
              stroke="var(--color-primary)"
              strokeWidth="1.6"
              strokeLinecap="round"
              className="hero-line-pulse"
            />
            <path
              d="M868 206 C866 266 808 308 678 318"
              fill="none"
              stroke="var(--color-primary)"
              strokeWidth="1.6"
              strokeLinecap="round"
              className="hero-line-pulse hero-line-pulse-delay"
            />
          </svg>

          {/* Floating card kiri (xl+) */}
          <div className="hero-float-l absolute left-2 top-6 z-20 hidden w-48 rounded-2xl border border-surface-border bg-surface-card p-4 shadow-[0_20px_40px_-24px_rgba(0,0,0,0.28)] backdrop-blur-xs xl:block">
            <span
              aria-hidden="true"
              className="flex size-8 items-center justify-center gap-0.5 rounded-full bg-accent-soft"
            >
              {[5, 11, 15, 10, 6].map((h, i) => (
                <span
                  key={i}
                  className="hero-eq-bar w-0.5 rounded-full bg-primary"
                  style={{ height: `${h}px`, animationDelay: `${-i * 0.16}s` }}
                />
              ))}
            </span>
            <p className="mt-3.5 font-display text-sm font-semibold leading-snug text-text-main">
              {lang === "en" ? "Ideas into shipped apps." : "Ide menjadi produk nyata."}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-text-muted">
              {lang === "en"
                ? "Web, Android, and clean backend APIs."
                : "Web, Android, hingga backend API."}
            </p>
          </div>

          {/* Floating card kanan (xl+) */}
          <div className="hero-float-r absolute right-2 top-14 z-20 hidden w-48 rounded-2xl border border-surface-border bg-surface-card p-4 shadow-[0_20px_40px_-24px_rgba(0,0,0,0.28)] backdrop-blur-xs xl:block">
            <div className="flex items-center">
              {PREVIEW_THUMBS.map((src) => (
                <img
                  key={src}
                  src={src}
                  alt=""
                  aria-hidden="true"
                  className="-mr-2 size-7 rounded-full border-2 border-surface-card object-cover"
                />
              ))}
              <span className="flex size-7 items-center justify-center rounded-full border-2 border-surface-card bg-accent-soft font-mono text-[10px] font-semibold text-text-main">
                +{Math.max(shippedCount - PREVIEW_THUMBS.length, 1)}
              </span>
            </div>
            <p className="mt-3.5 font-display text-sm font-semibold leading-snug text-text-main">
              {shippedCount}+ {lang === "en" ? "Real Projects" : "Project Nyata"}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-text-muted">
              {lang === "en"
                ? "Live demos, APKs & open source repos."
                : "Demo langsung, APK & kode sumber."}
            </p>
          </div>

          {/* 3D Cylindrical Orbit Ring mengelilingi portrait cutout Stefano */}
          <OrbitRing
            avatarUrl="/profile-orbit.png"
            avatarAlt={profile.name}
            ringSeconds={48}
            reducedMotion={prefersReduced}
          />
        </div>

        {/* Baris Meta Bawah: Lokasi & Status + Scroll Cue */}
        <AnimatedContent
          trigger="mount"
          distance={24}
          duration={0.7}
          delay={0.35}
          className="relative z-10 mt-2 flex w-full flex-col items-center justify-between gap-3 border-t border-surface-border/60 pt-4 text-center sm:flex-row sm:text-left"
        >
          <div className="flex items-center gap-2.5">
            <span className="size-2 rounded-full bg-success" aria-hidden="true" />
            <p className="font-mono text-xs uppercase tracking-[0.08em] text-text-muted">
              {profile.location} · {t("profile.statusFull")}
            </p>
          </div>

          <a
            href="#about"
            className="inline-flex items-center gap-1.5 font-mono text-xs text-text-muted transition-colors hover:text-text-main focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <span>@{profile.username}</span>
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 5v14M19 12l-7 7-7-7" />
            </svg>
          </a>
        </AnimatedContent>
      </div>
    </section>
  );
}
