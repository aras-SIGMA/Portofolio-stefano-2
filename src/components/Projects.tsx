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

function downloadLabel(project: Project, t: ReturnType<typeof useI18n>["t"]): string {
  const url = project.download_url?.toLowerCase() ?? "";
  const platform = project.platform ?? (url.endsWith(".apk") ? "android" : url.endsWith(".exe") ? "desktop" : null);
  if (platform === "android") return t("projects.downloadApk");
  if (platform === "desktop") return t("projects.downloadExe");
  return t("projects.download");
}

/** Aplikasi mobile ditampilkan dalam bingkai ponsel agar kanvas screenshot sesuai aplikasi. */
const isMobileCanvas = (project: Project) => project.platform === "android";

export default function Projects() {
  const { t } = useI18n();
  const { projects: apiProjects, source } = useContent();
  const { projects: githubProjects, loading } = useGithubRepos({
    enabled: source === "fallback",
  });
  const projects = source === "fallback" ? githubProjects : apiProjects;
  const [active, setActive] = useState<Project | null>(null);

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
      </Reveal>

      {loading ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 sm:mt-10">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-80 animate-pulse rounded-2xl bg-surface-card" />
          ))}
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 sm:mt-10">
          {projects.map((p, i) => {
            const image = resolveMediaUrl(p.thumbnail);
            return (
              <motion.article
                key={p.repo || `${p.name}-${i}`}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.45, delay: Math.min(i * 0.06, 0.3), ease: "easeOut" }}
                className="flex flex-col overflow-hidden rounded-2xl border border-surface-border bg-surface-card transition hover:border-primary/50 hover:shadow-lg"
              >
                <button
                  type="button"
                  onClick={() => {
                    setActive(p);
                    track("click", `project:${p.name}:detail`);
                  }}
                  aria-label={`${t("projects.detail")}: ${p.name}`}
                  className="group relative block aspect-[16/10] w-full overflow-hidden bg-accent-soft text-left"
                >
                  {image && isMobileCanvas(p) ? (
                    <div className="flex size-full items-center justify-center bg-gradient-to-br from-accent-soft via-surface-card to-accent-soft px-4 py-3">
                      <div className="relative h-full overflow-hidden rounded-[1.35rem] border-[4px] border-[#1c2430] bg-[#1c2430] shadow-lg ring-1 ring-white/15 transition duration-500 group-hover:scale-[1.03]">
                        <img
                          src={image}
                          alt={`Screenshot ${p.name}`}
                          loading="lazy"
                          className="block h-full w-auto object-contain"
                        />
                      </div>
                    </div>
                  ) : image ? (
                    <img
                      src={image}
                      alt={`Screenshot ${p.name}`}
                      loading="lazy"
                      className="size-full object-cover transition duration-500 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <span className="grid size-full place-items-center font-display text-5xl font-semibold text-primary/30">
                      {p.name.slice(0, 1).toUpperCase()}
                    </span>
                  )}
                  <span className="absolute bottom-2 right-2 rounded-md bg-black/65 px-2 py-1 text-[11px] font-medium text-white opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
                    {t("projects.detail")} ↗
                  </span>
                </button>

                <div className="flex flex-1 flex-col p-4 sm:p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-semibold leading-snug text-text-main">{p.name}</h3>
                    {p.featured && (
                      <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary">
                        {t("projects.featured")}
                      </span>
                    )}
                  </div>
                  {p.language && (
                    <p className="mt-1 font-mono text-xs text-text-muted">{p.language}</p>
                  )}
                  {p.description && (
                    <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-text-muted">
                      {p.description}
                    </p>
                  )}
                  <div className="mt-auto flex flex-wrap gap-2 pt-4">{linkButtons(p)}</div>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}

      <Lightbox
        open={active !== null}
        onClose={() => setActive(null)}
        label={active?.name ?? ""}
        closeLabel={t("projects.close")}
      >
        {active && (
          <div className="space-y-4 pt-2">
            {activeImage && isMobileCanvas(active) ? (
              <div className="flex justify-center">
                <div className="overflow-hidden rounded-[2rem] border-[6px] border-[#1c2430] bg-[#1c2430] shadow-2xl ring-1 ring-white/15">
                  <img
                    src={activeImage}
                    alt={`Screenshot ${active.name}`}
                    className="block max-h-[65vh] w-auto object-contain"
                  />
                </div>
              </div>
            ) : activeImage ? (
              <img
                src={activeImage}
                alt={`Screenshot ${active.name}`}
                className="mx-auto max-h-[65vh] w-full rounded-xl bg-accent-soft object-contain"
              />
            ) : (
              <div className="grid h-48 place-items-center rounded-xl bg-accent-soft text-sm text-text-muted">
                {t("projects.noImage")}
              </div>
            )}
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-xl font-semibold text-text-main">{active.name}</h3>
                {active.featured && (
                  <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary">
                    {t("projects.featured")}
                  </span>
                )}
                {active.language && (
                  <span className="font-mono text-xs text-text-muted">{active.language}</span>
                )}
              </div>
              {active.description && (
                <p className="mt-2 text-sm leading-relaxed text-text-muted">{active.description}</p>
              )}
              <div className="mt-4 flex flex-wrap gap-2">{linkButtons(active)}</div>
            </div>
          </div>
        )}
      </Lightbox>
    </section>
  );
}
