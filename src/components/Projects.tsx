import { useRef, useState } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useGithubRepos } from "../hooks/useGithubRepos";
import { useIsMobile } from "../hooks/useIsMobile";
import { resolveMediaUrl, useContent } from "../context/ContentContext";
import { track } from "../lib/telemetry";
import { useI18n } from "../i18n";
import LangTitle from "./LangTitle";
import AnimatedContent from "./motion/AnimatedContent";
import { Lightbox } from "./ui/lightbox";
import TargetCursor from "./ui/TargetCursor";
import type { Project } from "../data/projects";

const actionClass =
  "inline-flex items-center gap-1.5 rounded-full border border-surface-border px-3.5 py-1.5 text-xs font-medium text-text-main transition-colors duration-200 hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
const primaryActionClass =
  "inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-1.5 text-xs font-medium text-primary-contrast transition-opacity duration-200 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

const STORY_KEYS = ["problem", "solution", "result"] as const;
type StoryKey = (typeof STORY_KEYS)[number];

function storyOf(project: Project): Array<{ key: StoryKey; text: string }> {
  return STORY_KEYS.flatMap((key) => {
    const text = project[key]?.trim();
    return text ? [{ key, text }] : [];
  });
}

function downloadLabel(project: Project, t: ReturnType<typeof useI18n>["t"]): string {
  const url = project.download_url?.toLowerCase() ?? "";
  const platform =
    project.platform ??
    (url.endsWith(".apk") ? "android" : url.endsWith(".exe") ? "desktop" : null);
  if (platform === "android") return t("projects.downloadApk");
  if (platform === "desktop") return t("projects.downloadExe");
  return t("projects.download");
}

const isMobileCanvas = (project: Project) => project.platform === "android";

type VisualProps = {
  project: Project;
  image?: string;
  variant: "featured" | "card" | "modal";
  detailLabel?: string;
  onOpen?: () => void;
};

function ProjectVisual({ project, image, variant, detailLabel, onOpen }: VisualProps) {
  const isFeatured = variant === "featured";
  const isModal = variant === "modal";
  const frame = isMobileCanvas(project) && Boolean(image);

  const content = frame ? (
    <div
      className={`flex size-full items-center justify-center bg-accent-soft ${
        isFeatured ? "px-6 py-5" : "px-4 py-3"
      }`}
    >
      <div
        className={`aspect-[390/844] w-auto overflow-hidden rounded-[1.25rem] border-[4px] border-[#1c2430] bg-[#1c2430] shadow-md ring-1 ring-white/10 ${
          isModal ? "h-[60vh] max-h-[620px]" : "h-full"
        } ${
          isFeatured || variant === "card"
            ? "transition-transform duration-300 group-hover:scale-[1.02]"
            : ""
        }`}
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
      className={`${
        isModal ? "max-h-[60vh] w-full rounded-xl object-contain" : "size-full object-cover"
      } ${
        isFeatured || variant === "card"
          ? "transition-transform duration-300 group-hover:scale-[1.02]"
          : ""
      }`}
    />
  ) : (
    <span className="grid size-full place-items-center font-display text-4xl font-semibold text-text-muted/30">
      {project.name.slice(0, 1).toUpperCase()}
    </span>
  );

  // Semua card di grid memakai rasio 16:10 seragam agar tinggi baris selalu sejajar
  const sizing = isFeatured
    ? "h-[260px] sm:h-[340px] lg:h-[400px] w-full rounded-xl"
    : isModal
      ? "w-full rounded-xl bg-accent-soft"
      : "aspect-[16/10] w-full";

  if (!onOpen) {
    return (
      <div className={`flex items-center justify-center overflow-hidden bg-accent-soft ${sizing}`}>
        {content}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`${detailLabel}: ${project.name}`}
      className={`group relative block overflow-hidden bg-accent-soft text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${sizing}`}
    >
      {content}
      {isMobileCanvas(project) && !isModal && (
        <span className="absolute left-3 top-3 rounded-full bg-bg-base px-2.5 py-0.5 font-mono text-[11px] font-medium text-text-main backdrop-blur-xs">
          Android
        </span>
      )}
      <span className="absolute bottom-3 right-3 rounded-full bg-bg-base px-3 py-1 text-xs font-medium text-text-main opacity-0 backdrop-blur-xs transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
        {detailLabel}
      </span>
    </button>
  );
}

type FeaturedStackCardProps = {
  project: Project;
  index: number;
  total: number;
  progress: MotionValue<number>;
  enableStack: boolean;
  onOpen: () => void;
  actions: React.ReactNode;
  outcomeLabel: string;
  viewCaseLabel: string;
};

function FeaturedStackCard({
  project,
  index,
  total,
  progress,
  enableStack,
  onOpen,
  actions,
  outcomeLabel,
  viewCaseLabel,
}: FeaturedStackCardProps) {
  const isLast = index === total - 1;
  const rangeStart = index / total;
  const targetScale = 1 - (total - 1 - index) * 0.035;
  const targetOpacity = isLast ? 1 : 0.88;

  const scale = useTransform(progress, [rangeStart, 1], [1, targetScale]);
  const opacity = useTransform(progress, [rangeStart, 1], [1, targetOpacity]);

  const outcome = project.result?.trim();

  return (
    <div
      className={enableStack ? "md:sticky" : undefined}
      style={enableStack ? { top: `${5.5 + index * 1.25}rem` } : undefined}
    >
      <motion.article
        style={enableStack ? { scale, opacity, transformOrigin: "top center" } : undefined}
        className="overflow-hidden rounded-2xl border border-surface-border bg-surface-card p-5 shadow-[0_12px_32px_rgba(20,20,22,0.06)] dark:shadow-[0_16px_40px_rgba(0,0,0,0.35)] sm:p-7 lg:p-8"
      >
        <div className="grid items-center gap-6 lg:grid-cols-12 lg:gap-10">
          <div className={`lg:col-span-6 ${index % 2 === 1 ? "lg:order-2" : ""}`}>
            <ProjectVisual
              project={project}
              image={resolveMediaUrl(project.thumbnail)}
              variant="featured"
              detailLabel={viewCaseLabel}
              onOpen={onOpen}
            />
          </div>

          <div className={`flex flex-col lg:col-span-6 ${index % 2 === 1 ? "lg:order-1" : ""}`}>
            {project.language && (
              <p className="font-mono text-xs text-text-muted">{project.language}</p>
            )}

            <h3 className="mt-2 font-display text-2xl font-semibold tracking-tight text-text-main sm:text-3xl">
              {project.name}
            </h3>

            {project.description && (
              <p className="mt-3 max-w-prose text-sm leading-relaxed text-text-muted sm:text-base">
                {project.description}
              </p>
            )}

            {outcome && (
              <div className="mt-5 border-t border-surface-border pt-4">
                <p className="text-xs font-medium text-text-main">{outcomeLabel}</p>
                <p className="mt-1 max-w-prose text-sm leading-relaxed text-text-muted">
                  {outcome}
                </p>
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <button type="button" onClick={onOpen} className={primaryActionClass}>
                {viewCaseLabel}
              </button>
              {actions}
            </div>
          </div>
        </div>
      </motion.article>
    </div>
  );
}

type CompactProjectCardProps = {
  project: Project;
  onOpen: () => void;
  t: ReturnType<typeof useI18n>["t"];
};

function CompactProjectCard({ project, onOpen, t }: CompactProjectCardProps) {
  return (
    <article
      data-cursor-label={t("projects.detail")}
      className="cursor-target flex flex-col overflow-hidden rounded-2xl border border-surface-border bg-surface-card transition-colors duration-200 hover:border-text-muted/40"
    >
      <ProjectVisual
        project={project}
        image={resolveMediaUrl(project.thumbnail)}
        variant="card"
        detailLabel={t("projects.detail")}
        onOpen={onOpen}
      />

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <h4 className="font-display text-base font-semibold leading-snug text-text-main">
            <button
              type="button"
              onClick={onOpen}
              className="text-left transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              {project.name}
            </button>
          </h4>
        </div>

        {project.language && (
          <p className="mt-1 font-mono text-xs text-text-muted">{project.language}</p>
        )}

        {project.description && (
          <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-text-muted">
            {project.description}
          </p>
        )}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-surface-border/70 pt-4">
          <button
            type="button"
            onClick={onOpen}
            className="text-xs font-medium text-text-main transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {t("projects.detail")}
          </button>

          <div className="flex items-center gap-3">
            {project.demo && (
              <a
                href={project.demo}
                target="_blank"
                rel="noreferrer"
                onClick={() => track("click", `project:${project.name}:demo`)}
                className="text-xs font-medium text-primary transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                {t("projects.demo")} ↗
              </a>
            )}
            {project.download_url && (
              <a
                href={project.download_url}
                target="_blank"
                rel="noreferrer"
                onClick={() => track("click", `project:${project.name}:download`)}
                className="text-xs font-medium text-primary transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                {downloadLabel(project, t)}
              </a>
            )}
            {project.repo && (
              <a
                href={project.repo}
                target="_blank"
                rel="noreferrer"
                onClick={() => track("click", `project:${project.name}:repo`)}
                className="text-xs font-medium text-text-muted transition-colors hover:text-text-main focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                {t("projects.repo")} ↗
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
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

  const stackRef = useRef<HTMLDivElement>(null);
  const moreWorkRef = useRef<HTMLDivElement>(null);
  const isMobile = useIsMobile();
  const prefersReduced = useReducedMotion();
  const enableStack = !isMobile && !prefersReduced;

  const { scrollYProgress } = useScroll({
    target: stackRef,
    offset: ["start start", "end end"],
  });

  // 3 featured membentuk sticky deck yang proporsional; sisanya mengisi grid 3 kolom seimbang
  const featured = projects.filter((p) => p.featured).slice(0, 3);
  const featuredNames = new Set(featured.map((p) => p.name));
  const rest = projects.filter((p) => !featuredNames.has(p.name));

  const openDetail = (p: Project) => {
    setActive(p);
    track("click", `project:${p.name}:detail`);
  };

  const secondaryLinks = (p: Project) => (
    <>
      {p.demo && (
        <a
          href={p.demo}
          target="_blank"
          rel="noreferrer"
          onClick={() => track("click", `project:${p.name}:demo`)}
          className={actionClass}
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
          className={actionClass}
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

  const modalLinks = (p: Project) => {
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
    <section id="projects" className="relative mx-auto max-w-page px-4 py-14 sm:px-6 sm:py-20">
      <AnimatedContent distance={50} duration={0.75} stagger={0.08}>
        <p className="font-mono text-xs uppercase tracking-[0.08em] text-text-muted">
          Projects
        </p>
        <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          <LangTitle k="projects.title" />
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-text-muted sm:text-base">
          {t("projects.subtitle")}
        </p>
      </AnimatedContent>

      {loading ? (
        <div
          className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
          role="status"
          aria-busy="true"
        >
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-72 animate-pulse rounded-2xl bg-surface-card" />
          ))}
        </div>
      ) : (
        <>
          {featured.length > 0 && (
            <div
              ref={stackRef}
              className="relative mt-10 space-y-6 md:space-y-12"
            >
              {featured.map((p, i) => (
                <FeaturedStackCard
                  key={p.repo || `${p.name}-featured`}
                  project={p}
                  index={i}
                  total={featured.length}
                  progress={scrollYProgress}
                  enableStack={enableStack}
                  onOpen={() => openDetail(p)}
                  actions={secondaryLinks(p)}
                  outcomeLabel={labels.result}
                  viewCaseLabel={t("projects.viewCase")}
                />
              ))}
            </div>
          )}

          {rest.length > 0 && (
            <div
              ref={moreWorkRef}
              className={featured.length > 0 ? "mt-16 border-t border-surface-border pt-12 sm:mt-20" : "mt-10"}
            >
              <TargetCursor
                container={moreWorkRef}
                spinDuration={3.5}
                hoverDuration={0.3}
                size={35}
                hideDefaultCursor
                parallaxOn
              />
              {featured.length > 0 && (
                <AnimatedContent distance={35} duration={0.65}>
                  <h3 className="font-display text-xl font-semibold tracking-tight text-text-main">
                    {t("projects.more")}
                  </h3>
                </AnimatedContent>
              )}
              <AnimatedContent
                distance={60}
                duration={0.75}
                stagger={0.07}
                className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
              >
                {rest.map((p, i) => (
                  <CompactProjectCard
                    key={p.repo || `${p.name}-${i}`}
                    project={p}
                    onOpen={() => openDetail(p)}
                    t={t}
                  />
                ))}
              </AnimatedContent>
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
          <div className="grid gap-6 pt-2 lg:grid-cols-5 lg:items-start">
            <div className="lg:col-span-2">
              <ProjectVisual project={active} image={activeImage} variant="modal" />
            </div>
            <div className="lg:col-span-3">
              {active.language && (
                <p className="font-mono text-xs text-text-muted">{active.language}</p>
              )}
              <h3 className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-text-main">
                {active.name}
              </h3>
              {active.description && (
                <p className="mt-2.5 max-w-prose text-sm leading-relaxed text-text-muted">
                  {active.description}
                </p>
              )}

              {storyOf(active).length > 0 && (
                <dl className="mt-6 divide-y divide-surface-border border-t border-surface-border">
                  {storyOf(active).map(({ key, text }) => (
                    <div key={key} className="py-3.5 first:pt-4">
                      <dt className="text-xs font-semibold text-text-main">{labels[key]}</dt>
                      <dd className="mt-1 max-w-prose text-sm leading-relaxed text-text-muted">
                        {text}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}

              <div className="mt-6 flex flex-wrap gap-2.5">{modalLinks(active)}</div>
            </div>
          </div>
        )}
      </Lightbox>
    </section>
  );
}
