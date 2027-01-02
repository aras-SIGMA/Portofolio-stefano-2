import { useMemo, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ApiIcon,
  CodeIcon,
  CloudIcon,
  Css3Icon,
  DartIcon,
  FigmaIcon,
  GitBranchIcon,
  Html5Icon,
  JavaScriptIcon,
  MobileProgramming01Icon,
  PythonIcon,
  ReactIcon,
  ServerCogIcon,
  ShieldKeyIcon,
  TailwindcssIcon,
  TerminalIcon,
  Typescript01Icon,
} from "@hugeicons/core-free-icons";
import { useContent } from "../context/ContentContext";
import { useI18n, type TKey } from "../i18n";
import LangTitle from "./LangTitle";
import AnimatedContent from "./motion/AnimatedContent";
import type { SkillGroup } from "../data/skills";

const skillIcons: Record<string, typeof CodeIcon> = {
  HTML: Html5Icon,
  CSS: Css3Icon,
  JavaScript: JavaScriptIcon,
  React: ReactIcon,
  Svelte: CodeIcon,
  "Tailwind CSS": TailwindcssIcon,
  Flutter: MobileProgramming01Icon,
  Dart: DartIcon,
  "Node.js": TerminalIcon,
  Express: ServerCogIcon,
  "REST API": ApiIcon,
  "JWT Auth": ShieldKeyIcon,
  TypeScript: Typescript01Icon,
  Python: PythonIcon,
  Git: GitBranchIcon,
  Vercel: CloudIcon,
  Figma: FigmaIcon,
};

const categoryIcons: Record<string, typeof CodeIcon> = {
  Frontend: ReactIcon,
  Mobile: MobileProgramming01Icon,
  Backend: ServerCogIcon,
  "Bahasa & Lainnya": TerminalIcon,
};

const categoryKeys: Record<string, TKey> = {
  Frontend: "skills.frontend",
  Mobile: "skills.mobile",
  Backend: "skills.backend",
  "Bahasa & Lainnya": "skills.other",
};

type SkillCardProps = {
  group: SkillGroup;
  title: string;
  spanClass: string;
  reducedMotion: boolean;
  expanded: boolean;
};

function SkillCard({ group, title, spanClass, reducedMotion, expanded }: SkillCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const CategoryIcon = categoryIcons[group.category] ?? CodeIcon;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || e.pointerType !== "mouse" || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    cardRef.current.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    cardRef.current.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  return (
    <motion.div
      ref={cardRef}
      initial={reducedMotion ? false : { opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      onPointerMove={handlePointerMove}
      className={`group/card relative overflow-hidden rounded-2xl border border-surface-border bg-surface-card p-5 transition-colors duration-200 hover:border-primary/40 sm:p-6 ${spanClass}`}
    >
      {/* Spotlight halus mengikuti kursor (desktop mouse only, token primary) */}
      {!reducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/card:opacity-100"
          style={{
            background:
              "radial-gradient(280px circle at var(--mx, 50%) var(--my, 50%), color-mix(in srgb, var(--color-primary) 10%, transparent), transparent 70%)",
          }}
        />
      )}

      <div className="relative">
        <div className="flex items-center justify-between gap-3 border-b border-surface-border/70 pb-3.5">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-lg border border-surface-border bg-accent-soft text-text-main transition-colors duration-200 group-hover/card:border-primary/35 group-hover/card:text-primary">
              <HugeiconsIcon icon={CategoryIcon} size={16} strokeWidth={1.7} aria-hidden />
            </span>
            <h3 className="font-display text-base font-semibold tracking-tight text-text-main">
              {title}
            </h3>
          </div>
          <span className="font-mono text-xs text-text-muted">
            {group.skills.length}
          </span>
        </div>

        <ul
          role="list"
          className={`mt-4 grid gap-2.5 ${
            expanded
              ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4"
              : "grid-cols-2 sm:flex sm:flex-wrap"
          }`}
        >
          {group.skills.map((skill, idx) => (
            <motion.li
              key={skill}
              initial={reducedMotion ? false : { opacity: 0, y: 6 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-24px" }}
              transition={{
                duration: 0.25,
                delay: reducedMotion ? 0 : Math.min(idx * 0.03, 0.2),
                ease: "easeOut",
              }}
              whileHover={reducedMotion ? undefined : { y: -2 }}
              className="group/chip flex items-center gap-2 rounded-xl border border-surface-border/80 bg-bg-base px-3 py-2 text-sm font-medium text-text-main transition-colors duration-200 hover:border-primary/45 hover:bg-accent-soft"
            >
              <HugeiconsIcon
                icon={skillIcons[skill] ?? CodeIcon}
                size={15}
                strokeWidth={1.75}
                className="shrink-0 text-text-muted transition-colors duration-200 group-hover/chip:text-primary"
                aria-hidden
              />
              <span className="truncate">{skill}</span>
            </motion.li>
          ))}
        </ul>
      </div>
    </motion.div>
  );
}

export default function Skills() {
  const { t } = useI18n();
  const { skills: skillGroups } = useContent();
  const [selected, setSelected] = useState("all");
  const prefersReduced = Boolean(useReducedMotion());
  const ref = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const x = useTransform(scrollYProgress, [0, 1], prefersReduced ? ["0%", "0%"] : ["4%", "-12%"]);

  const visibleGroups = useMemo(
    () => (selected === "all" ? skillGroups : skillGroups.filter((g) => g.category === selected)),
    [skillGroups, selected],
  );

  const labelOf = (category: string) =>
    categoryKeys[category] ? t(categoryKeys[category]) : category;

  // Bento span seimbang saat mode "all": kategori padat dapat 7 kolom, ringkas 5 kolom
  const spanFor = (group: SkillGroup) => {
    if (selected !== "all") return "lg:col-span-12";
    return group.skills.length >= 5 ? "lg:col-span-7" : "lg:col-span-5";
  };

  return (
    <section ref={ref} id="skills" className="relative overflow-hidden py-14 sm:py-20">
      <div className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 select-none">
        <motion.p
          style={{ x }}
          aria-hidden="true"
          className="whitespace-nowrap font-display text-[18vw] font-bold leading-none text-text-main opacity-[0.06] dark:opacity-[0.11]"
        >
          SKILLS · TOOLS · SKILLS · TOOLS
        </motion.p>
      </div>

      <div className="relative mx-auto max-w-page px-4 sm:px-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <AnimatedContent distance={50} duration={0.75} stagger={0.08}>
            <p className="font-mono text-xs uppercase tracking-[0.08em] text-text-muted">
              Skills &amp; Tools
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              <LangTitle k="skills.title" />
            </h2>
          </AnimatedContent>

          {skillGroups.length > 1 && (
            <AnimatedContent
              distance={30}
              duration={0.65}
              delay={0.08}
              role="group"
              aria-label={t("skills.title")}
              className="flex flex-wrap gap-1.5"
            >
              {["all", ...skillGroups.map((g) => g.category)].map((cat) => {
                const isActive = selected === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelected(cat)}
                    aria-pressed={isActive}
                    className={`relative rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                      isActive
                        ? "text-primary-contrast"
                        : "border border-surface-border bg-surface-card text-text-muted hover:text-text-main"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="skills-filter-pill"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-primary"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10">
                      {cat === "all" ? t("skills.all") : labelOf(cat)}
                    </span>
                  </button>
                );
              })}
            </AnimatedContent>
          )}
        </div>

        <AnimatedContent
          distance={60}
          duration={0.75}
          className="mt-8 grid grid-cols-1 gap-4 sm:mt-10 sm:gap-5 lg:grid-cols-12"
        >
          {visibleGroups.map((group) => (
            <SkillCard
              key={group.category}
              group={group}
              title={labelOf(group.category)}
              spanClass={spanFor(group)}
              reducedMotion={prefersReduced}
              expanded={selected !== "all"}
            />
          ))}
        </AnimatedContent>
      </div>
    </section>
  );
}
