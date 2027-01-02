import { useState } from "react";
import { motion } from "framer-motion";
import { useGithubRepos } from "../hooks/useGithubRepos";
import { resolveMediaUrl, useContent } from "../context/ContentContext";
import { track } from "../lib/telemetry";
import { useI18n } from "../i18n";
import LangTitle from "./LangTitle";
import { Reveal } from "./motion/Reveal";
import { Lightbox } from "./ui/lightbox";
import type { Project } from "../data/projects";

const actionClass =
  "inline-flex items-center gap-1.5 rounded-lg border border-surface-border px-3 py-1.5 text-xs font-medium transition hover:border-primary hover:text-primary";
const primaryActionClass =
  "inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-contrast transition hover:opacity-90";

const STORY_KEYS = ["problem", "solution", "result"] as const;
type StoryKey = (typeof STORY_KEYS)[number];

const STORY_STYLES: Record<StoryKey, { pill: string; rail: string }> = {
  problem: {
    pill: "bg-[#b4574e]/15 text-[#9e443b] dark:bg-[#b4574e]/25 dark:text-[#e69a92]",
    rail: "border-l-[#b4574e]",
  },
  solution: {
    pill: "bg-primary/10 text-primary dark:bg-primary/25 dark:text-[#8ab8f5]",
    rail: "border-l-primary",
  },
  result: {
    pill: "bg-[#7a9b76]/20 text-[#4f734a] dark:bg-[#7a9b76]/25 dark:text-[#a9cfa4]",
    rail: "border-l-[#7a9b76]",
  },
};

function storyOf(project: Project): Array<{ key: StoryKey; text: string }> {
  return STORY_KEYS.flatMap((key) => {
    const text = project[key]?.trim();
    return text ? [{ key, text }] : [];
  });
}

function downloadLabel(project: Project, t: ReturnType<typeof useI18n>["t"]): string {
  const url = project.download_url?.toLowerCase() ?? "";
  const platform = project.platform ?? (url.endsWith(".apk") ? "android" : url.endsWith(".exe") ? "desktop" : null);
  if (platform === "android") return t("projects.downloadApk");
  if (platform === "desktop") return t("projects.downloadExe");
  return t("projects.download");
}

/** Aplikasi mobile ditampilkan dalam bingkai ponsel agar kanvas screenshot sesuai aplikasi. */
const isMobileCanvas = (project: Project) => project.platform === "android";

type VisualProps = {
  project: Project;
  image?: string;
  variant: "hero" | "card" | "modal";
  detailLabel?: string;
  onOpen?: () => void;
};

function ProjectVisual({ project, image, variant, detailLabel, onOpen }: VisualProps) {
  const isHero = variant === "hero";
  const isModal = variant === "modal";
  const frame = isMobileCanvas(project) && image;

  const content = frame ? (
    <div className="flex size-full items-center justify-center bg-gradient-to-br from-accent-soft via-surface-card to-accent-soft px-4 py-3">
      <div
        className={`aspect-[390/844] w-auto overflow-hidden rounded-[1.35rem] border-[4px] border-[#1c2430] bg-[#1c2430] shadow-lg ring-1 ring-white/15 ${
          isModal ? "h-[60vh] max-h-[620px]" : "h-full"
        } ${isHero ? "transition duration-500 group-hover:scale-[1.03]" : ""}`}
      >
        <img
          src={image}
          alt={`Screenshot ${project.name}`}
          loading="lazy"
          className="block size-full object-contain"
        />
      </div>
    </div>
  ) : image ? (
    <img
      src={image}
      alt={`Screenshot ${project.name}`}
      loading="lazy"
      className={`${isModal ? "max-h-[60vh] w-full rounded-xl object-contain" : "size-full object-cover"} ${
        isHero || variant === "card" ? "transition duration-500 group-hover:scale-[1.03]" : ""
      }`}
    />
  ) : (
    <span className="grid size-full place-items-center font-display text-5xl font-semibold text-primary/30">
      {project.name.slice(0, 1).toUpperCase()}
    </span>
  );

  const sizing = isHero
    ? "h-[360px] sm:h-[440px] w-full rounded-2xl"
    : isModal
      ? "w-full rounded-xl bg-accent-soft"
      : frame
        ? "h-[320px] w-full"
        : "aspect-[16/10] w-full";

  if (!onOpen) {
    return <div className={`flex items-center justify-center overflow-hidden bg-accent-soft ${sizing}`}>{content}</div>;
  }

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`${detailLabel}: ${project.name}`}
      className={`group relative block overflow-hidden bg-accent-soft text-left ${sizing}`}
    >
      {content}
      {isMobileCanvas(project) && (variant === "card" || isHero) && (
        <span className="absolute left-3 top-3 rounded-md bg-black/65 px-2 py-1 text-[10px] font-medium uppercase tracking-wide text-white">
          Android
        </span>
      )}
      <span className="absolute bottom-2 right-2 rounded-md bg-black/65 px-2 py-1 text-[11px] font-medium text-white opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
        {detailLabel} ↗
      </span>
    </button>
  );
}

type StoryRowProps = {
  label: string;
  text: string;
  storyKey: StoryKey;
  compact?: boolean;
};

function StoryRow({ label, text, storyKey, compact = false }: StoryRowProps) {
  const style = STORY_STYLES[storyKey];
  return (
    <div className={`border-l-2 pl-3 ${style.rail}`}>
      <span
        className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${style.pill}`}
      >
        {label}
      </span>
      <p className={`mt-1 leading-relaxed text-text-muted ${compact ? "line-clamp-2 text-xs" : "text-sm"}`}>
        {text}
      </p>
    </div>
  );
}

export default function Projects() {
  const { t } = useI18n();
  const { projects: apiProjects, source } = useContent();
  const { projects: githubProjects, loading } = useGithubRepos({
    enabled: source === "fallback",
  });
  const projects = source === "fallback" ? githubProjects : apiProjects;
  const [active, setActive] = useState<Project | null>(null);

  const heroes = projects.filter((p) => p.featured).slice(0, 2);
  const heroNames = new Set(heroes.map((p) => p.name));
  const rest = projects.filter((p) => !heroNames.has(p.name));

  const openDetail = (p: Project) => {
    setActive(p);
    track("click", `project:${p.name}:detail`);
  };

  const linkButtons = (p: Project) => {
    const primary = p.demo ? "demo" : p.download_url ? "download" : null;
    return (
      <>
        {p.demo && (
          <a
            href={p.demo}
            target="_blank"
            rel="noreferrer"
            onClick={() => track("click", `project:${p.name}:demo`)}
            className={primary === "demo" ? primaryActionClass : actionClass}
          >
            {t("projects.demo")} ↗
          </a>
        )}
        {p.download_url && (
          <a
            href={p.download_url}
            target="_blank"
            rel="noreferrer"
            onClick={() => track("click", `project:${p.name}:download`)}
            className={primary === "download" ? primaryActionClass : actionClass}
          >
            ↓ {downloadLabel(p, t)}
          </a>
        )}
        {p.repo && (
          <a
            href={p.repo}
            target="_blank"
            rel="noreferrer"
            onClick={() => track("click", `project:${p.name}:repo`)}
            className={actionClass}
          >
            {t("projects.repo")} ↗
          </a>
        )}
      </>
    );
  };

  const labels: Record<StoryKey, string> = {
    problem: t("projects.problem"),
    solution: t("projects.solution"),
    result: t("projects.result"),
  };

  const activeImage = active ? resolveMediaUrl(active.thumbnail) : undefined;

  return (
    <section id="projects" className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
      <Reveal>
        <p className="font-mono text-xs uppercase tracking-[0.08em] text-text-muted">
          Projects
        </p>
        <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          <LangTitle k="projects.title" />
        </h2>
        <p className="mt-4 max-w-2xl text-sm text-text-muted sm:text-base">
          {t("projects.subtitle")}
        </p>
        <div
          aria-label={t("projects.story")}
          className="mt-5 inline-flex flex-wrap items-center gap-2 rounded-full border border-surface-border bg-surface-card px-3 py-1.5"
        >
          <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${STORY_STYLES.problem.pill}`}>
            {labels.problem}
          </span>
          <span className="text-xs text-text-muted">→</span>
          <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${STORY_STYLES.solution.pill}`}>
            {labels.solution}
          </span>
          <span className="text-xs text-text-muted">→</span>
          <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${STORY_STYLES.result.pill}`}>
            {labels.result}
          </span>
        </div>
      </Reveal>

      {loading ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 sm:mt-10">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-80 animate-pulse rounded-2xl bg-surface-card" />
          ))}
        </div>
      ) : (
        <>
          {heroes.length > 0 && (
            <div className="mt-8 space-y-6 sm:mt-10">
              {heroes.map((p, i) => {
                const story = storyOf(p);
                return (
                  <motion.article
                    key={p.repo || `${p.name}-hero`}
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{ duration: 0.45, ease: "easeOut" }}
                    className="overflow-hidden rounded-3xl border border-surface-border bg-gradient-to-br from-surface-card via-surface-card to-primary/5 p-5 shadow-sm sm:p-8"
                  >
                    <div className="grid items-center gap-6 lg:grid-cols-2 lg:gap-10">
                      <div className={i % 2 === 1 ? "lg:order-2" : ""}>
                        <ProjectVisual
                          project={p}
                          image={resolveMediaUrl(p.thumbnail)}
                          variant="hero"
                          detailLabel={t("projects.viewCase")}
                          onOpen={() => openDetail(p)}
                        />
                      </div>
                      <div className={i % 2 === 1 ? "lg:order-1" : ""}>
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="font-mono text-xs font-semibold uppercase tracking-wide text-primary">
                            Featured · {String(i + 1).padStart(2, "0")}
                          </span>
                          {p.language && (
                            <span className="font-mono text-xs text-text-muted">{p.language}</span>
                          )}
                        </div>
                        <h3 className="mt-2 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
                          {p.name}
                        </h3>
                        {p.description && (
                          <p className="mt-3 text-sm leading-relaxed text-text-muted">
                            {p.description}
                          </p>
                        )}
                        {story.length > 0 && (
                          <div className="mt-5 space-y-3">
                            {story.map(({ key, text }) => (
                              <StoryRow key={key} storyKey={key} label={labels[key]} text={text} />
                            ))}
                          </div>
                        )}
                        <div className="mt-6 flex flex-wrap gap-2">{linkButtons(p)}</div>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}

          {rest.length > 0 && (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 sm:mt-8">
              {rest.map((p, i) => {
                const story = storyOf(p);
                return (
                  <motion.article
                    key={p.repo || `${p.name}-${i}`}
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{ duration: 0.45, delay: Math.min(i * 0.05, 0.25), ease: "easeOut" }}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-surface-border bg-surface-card transition hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-lg"
                  >
                    <ProjectVisual
                      project={p}
                      image={resolveMediaUrl(p.thumbnail)}
                      variant="card"
                      detailLabel={t("projects.detail")}
                      onOpen={() => openDetail(p)}
                    />
                    <div className="flex flex-1 flex-col p-4 sm:p-5">
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-mono text-[11px] font-semibold text-primary/70">
                          {String(heroes.length + i + 1).padStart(2, "0")}
                        </span>
                        {p.featured && (
                          <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary">
                            {t("projects.featured")}
                          </span>
                        )}
                      </div>
                      <h3 className="mt-1 text-base font-semibold leading-snug text-text-main">
                        {p.name}
                      </h3>
                      {p.language && (
                        <p className="mt-1 font-mono text-xs text-text-muted">{p.language}</p>
                      )}
                      {story.length > 0 ? (
                        <div className="mt-4 space-y-2.5">
                          {story.map(({ key, text }) => (
                            <StoryRow key={key} storyKey={key} label={labels[key]} text={text} compact />
                          ))}
                        </div>
                      ) : (
                        p.description && (
                          <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-text-muted">
                            {p.description}
                          </p>
                        )
                      )}
                      <div className="mt-auto flex flex-wrap gap-2 pt-4">{linkButtons(p)}</div>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}
        </>
      )}

      <Lightbox
        open={active !== null}
        onClose={() => setActive(null)}
        label={active?.name ?? ""}
        closeLabel={t("projects.close")}
      >
        {active && (
          <div className="grid gap-5 pt-2 lg:grid-cols-5 lg:items-start">
            <div className="lg:col-span-2">
              <ProjectVisual project={active} image={activeImage} variant="modal" />
            </div>
            <div className="lg:col-span-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-semibold uppercase tracking-wide text-primary">
                  {t("projects.viewCase")}
                </span>
                {active.featured && (
                  <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary">
                    {t("projects.featured")}
                  </span>
                )}
                {active.language && (
                  <span className="font-mono text-xs text-text-muted">{active.language}</span>
                )}
              </div>
              <h3 className="mt-2 font-display text-2xl font-semibold text-text-main">
                {active.name}
              </h3>
              {active.description && (
                <p className="mt-2 text-sm leading-relaxed text-text-muted">
                  {active.description}
                </p>
              )}
              <div className="mt-5 space-y-3">
                {storyOf(active).map(({ key, text }) => (
                  <StoryRow key={key} storyKey={key} label={labels[key]} text={text} />
                ))}
              </div>
              <div className="mt-6 flex flex-wrap gap-2">{linkButtons(active)}</div>
            </div>
          </div>
        )}
      </Lightbox>
    </section>
  );
}
