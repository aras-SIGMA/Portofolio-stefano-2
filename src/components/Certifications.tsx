import { useEffect, useMemo, useRef, useState } from "react";
import { useContent, resolveMediaUrl } from "../context/ContentContext";
import { track } from "../lib/telemetry";
import { useI18n } from "../i18n";
import LangTitle from "./LangTitle";
import AnimatedContent from "./motion/AnimatedContent";
import { Lightbox } from "./ui/lightbox";
import TargetCursor from "./ui/TargetCursor";
import type { Certification } from "../data/certifications";

const certImages = import.meta.glob("../assets/sertifikat_*.webp", {
  eager: true,
  import: "default",
}) as Record<string, string>;

const certImage = (file?: string | null) =>
  file ? certImages[`../assets/${file}`] ?? resolveMediaUrl(file) : undefined;

const BASE_CATEGORIES = [
  "Data & AI",
  "Software Engineering",
  "Professional Skills",
];

export default function Certifications() {
  const { t } = useI18n();
  const { certifications } = useContent();
  const [category, setCategory] = useState("all");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const certsAreaRef = useRef<HTMLDivElement>(null);

  const categories = useMemo(() => {
    const present = new Set(certifications.map((c) => c.category).filter(Boolean));
    return [
      ...BASE_CATEGORIES.filter((c) => present.has(c)),
      ...Array.from(present).filter((c) => !BASE_CATEGORIES.includes(c)),
    ];
  }, [certifications]);

  const visible = useMemo(
    () =>
      category === "all"
        ? certifications
        : certifications.filter((c) => c.category === category),
    [certifications, category],
  );

  useEffect(() => {
    setActiveIndex(null);
  }, [category]);

  const active = activeIndex !== null ? visible[activeIndex] ?? null : null;
  const activeImage = active ? certImage(active.image) : undefined;

  return (
    <section id="certifications" className="mx-auto max-w-page px-4 py-14 sm:px-6 sm:py-20">
      <AnimatedContent distance={50} duration={0.75} stagger={0.08}>
        <p className="font-mono text-xs uppercase tracking-[0.08em] text-text-muted">
          Certification &amp; Training
        </p>
        <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          <LangTitle k="certs.title" />
        </h2>
        <p className="mt-3 max-w-2xl text-sm text-text-muted">
          {t("certs.subtitle")}
        </p>
      </AnimatedContent>

      <div ref={certsAreaRef}>
        <TargetCursor
          container={certsAreaRef}
          spinDuration={3.5}
          hoverDuration={0.3}
          size={35}
          hideDefaultCursor
          parallaxOn
        />

        <AnimatedContent
          distance={30}
          duration={0.6}
          delay={0.08}
          className="mt-8 flex flex-wrap gap-2 sm:mt-10"
          role="group"
          aria-label={t("certs.title")}
        >
          {["all", ...categories].map((cat) => {
            const selected = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                aria-pressed={selected}
                className={
                  selected
                    ? "cursor-target rounded-full bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-contrast transition"
                    : "cursor-target rounded-full border border-surface-border bg-surface-card px-3.5 py-1.5 text-xs font-medium text-text-muted transition hover:border-primary hover:text-primary"
                }
              >
                {cat === "all" ? t("certs.all") : cat}
              </button>
            );
          })}
        </AnimatedContent>

        <AnimatedContent
          key={category}
          distance={55}
          duration={0.7}
          stagger={0.05}
          trigger={category === "all" ? "scroll" : "mount"}
          className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {visible.map((c: Certification, i) => {
            const image = certImage(c.image);
            return (
              <article
                key={`${c.title}-${i}`}
                data-cursor-label={t("certs.view")}
                className="cursor-target group flex flex-col overflow-hidden rounded-2xl border border-surface-border bg-surface-card transition hover:border-primary/50 hover:shadow-lg"
              >
              <button
                type="button"
                onClick={() => {
                  setActiveIndex(i);
                  track("click", `cert:${c.title}:view`);
                }}
                aria-label={`${t("certs.view")}: ${c.title}`}
                className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden bg-accent-soft p-3"
              >
                {image ? (
                  <img
                    src={image}
                    alt={c.title}
                    loading="lazy"
                    className="size-full object-contain transition duration-300 group-hover:scale-[1.02]"
                  />
                ) : (
                  <span className="text-xs text-text-muted">{t("certs.noImage")}</span>
                )}
                <span className="absolute bottom-2 right-2 rounded-md bg-black/65 px-2 py-1 text-[11px] font-medium text-white opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
                  {t("certs.view")} ↗
                </span>
              </button>

              <div className="flex flex-1 flex-col p-4">
                <h3 className="text-sm font-semibold leading-snug text-text-main">{c.title}</h3>
                <p className="mt-1 text-xs text-text-muted">
                  {[c.issuer, c.year].filter(Boolean).join(" · ")}
                </p>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3">
                  {c.category && (
                    <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">
                      {c.category}
                    </span>
                  )}
                  {c.link && (
                    <a
                      href={c.link}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => track("click", `cert:${c.title}:verify`)}
                      className="text-xs font-medium text-primary transition hover:underline"
                    >
                      {t("certs.verify")} ↗
                    </a>
                  )}
                </div>
              </div>
            </article>
          );
        })}
        </AnimatedContent>
      </div>

      <Lightbox
        open={active !== null}
        onClose={() => setActiveIndex(null)}
        label={active?.title ?? ""}
        closeLabel={t("certs.close")}
        onPrev={activeIndex !== null && activeIndex > 0 ? () => setActiveIndex(activeIndex - 1) : undefined}
        onNext={activeIndex !== null && activeIndex < visible.length - 1 ? () => setActiveIndex(activeIndex + 1) : undefined}
        prevLabel={t("certs.prev")}
        nextLabel={t("certs.next")}
      >
        {active && (
          <div className="space-y-4 pt-2">
            {activeImage ? (
              <img
                src={activeImage}
                alt={active.title}
                className="mx-auto max-h-[70vh] w-full rounded-xl bg-accent-soft object-contain"
              />
            ) : (
              <div className="grid h-48 place-items-center rounded-xl bg-accent-soft text-sm text-text-muted">
                {t("certs.noImage")}
              </div>
            )}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-semibold text-text-main">{active.title}</h3>
                <p className="mt-0.5 text-xs text-text-muted">
                  {[active.issuer, active.year, active.category].filter(Boolean).join(" · ")}
                </p>
              </div>
              {active.link && (
                <a
                  href={active.link}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => track("click", `cert:${active.title}:verify`)}
                  className="inline-flex rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-contrast transition hover:opacity-90"
                >
                  {t("certs.verify")} ↗
                </a>
              )}
            </div>
          </div>
        )}
      </Lightbox>
    </section>
  );
}
