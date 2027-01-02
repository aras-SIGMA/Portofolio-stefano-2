import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { profile as fallbackProfile } from "../data/profile";
import { fallbackProjects, type Project } from "../data/projects";
import { skillGroups as fallbackSkills, type SkillGroup } from "../data/skills";
import { certifications as fallbackCertifications, type Certification } from "../data/certifications";
import { safeHttpUrl } from "../lib/safeUrl";
import { API_BASE } from "../lib/apiBase";
import { reportError, track } from "../lib/telemetry";

export { API_BASE };

export type ProfileData = typeof fallbackProfile;
export type RemoteCopy = { id: Record<string, string>; en: Record<string, string> };
export type ContentSource = "api" | "cache" | "fallback";

export type ContentValue = {
  profile: ProfileData;
  projects: Project[];
  skills: SkillGroup[];
  certifications: Certification[];
  copy: RemoteCopy;
  source: ContentSource;
  apiBase: string | null;
};

const CACHE_KEY = "portfolio:content:v1";
const CACHE_TTL_MS = 5 * 60 * 1000;
const FETCH_TIMEOUT_MS = 8000;

const fallbackValue: Omit<ContentValue, "source" | "apiBase"> = {
  profile: fallbackProfile,
  projects: fallbackProjects,
  skills: fallbackSkills,
  certifications: fallbackCertifications,
  copy: { id: {}, en: {} },
};

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

const str = (v: unknown): string | null => (typeof v === "string" && v.trim() ? v.trim() : null);
const strArray = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && x.trim() !== "").map((x) => x.trim()) : [];

/** Path upload_relatif (/uploads/... atau uploads/...) → URL absolut ke VPS. */
export function resolveMediaUrl(path?: string | null): string | undefined {
  const trimmed = str(path);
  if (!trimmed) return undefined;
  if (/^https?:\/\//i.test(trimmed)) return safeHttpUrl(trimmed);
  if (trimmed.startsWith("/")) return API_BASE ? `${API_BASE}${trimmed}` : trimmed;
  if (trimmed.startsWith("uploads/")) return API_BASE ? `${API_BASE}/${trimmed}` : undefined;
  return undefined;
}

function mergeProfile(raw: unknown): ProfileData {
  if (!isObject(raw)) return fallbackProfile;
  const email = str(raw.email);
  return {
    name: str(raw.name) ?? fallbackProfile.name,
    username: str(raw.username) ?? fallbackProfile.username,
    roles: strArray(raw.roles).length ? strArray(raw.roles) : fallbackProfile.roles,
    tagline: str(raw.tagline) ?? fallbackProfile.tagline,
    location: str(raw.location) ?? fallbackProfile.location,
    status: str(raw.status) ?? fallbackProfile.status,
    about: strArray(raw.about).length ? strArray(raw.about) : fallbackProfile.about,
    email: email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : fallbackProfile.email,
    github: safeHttpUrl(raw.github) ?? fallbackProfile.github,
    linkedin: safeHttpUrl(raw.linkedin) ?? fallbackProfile.linkedin,
    whatsapp: safeHttpUrl(raw.whatsapp) ?? fallbackProfile.whatsapp,
  };
}

type NormalizedContent = Omit<ContentValue, "source" | "apiBase">;

function normalize(raw: unknown): NormalizedContent | null {
  if (!isObject(raw) || !isObject(raw.profile)) return null;
  if (!Array.isArray(raw.projects) || !Array.isArray(raw.skills) || !Array.isArray(raw.certifications)) return null;
  if (!isObject(raw.copy) || !isObject(raw.copy.id) || !isObject(raw.copy.en)) return null;

  const projects: Project[] = raw.projects.flatMap((p): Project[] => {
    if (!isObject(p)) return [];
    const name = str(p.name);
    if (!name) return [];
    return [{
      name,
      description: str(p.description) ?? "",
      problem: str(p.problem),
      solution: str(p.solution),
      result: str(p.result),
      language: str(p.language) ?? "",
      demo: safeHttpUrl(p.demo),
      download_url: safeHttpUrl(p.download_url) ?? null,
      platform:
        p.platform === "web" || p.platform === "android" || p.platform === "desktop"
          ? p.platform
          : null,
      repo: safeHttpUrl(p.repo) ?? "",
      featured: p.featured === true,
      sort_order: typeof p.sort_order === "number" ? p.sort_order : undefined,
      thumbnail: str(p.thumbnail),
    }];
  });

  const skills: SkillGroup[] = raw.skills.flatMap((g): SkillGroup[] => {
    if (!isObject(g)) return [];
    const category = str(g.category);
    if (!category) return [];
    return [{ category, skills: strArray(g.skills) }];
  });

  const certifications: Certification[] = raw.certifications.flatMap((c): Certification[] => {
    if (!isObject(c)) return [];
    const title = str(c.title);
    if (!title) return [];
    return [{
      title,
      issuer: str(c.issuer) ?? "",
      year: str(c.year) ?? "",
      category: str(c.category) ?? "",
      link: safeHttpUrl(c.link),
      image: str(c.image) ?? undefined,
      sort_order: typeof c.sort_order === "number" ? c.sort_order : undefined,
    }];
  });

  const copyStrings = (r: Record<string, unknown>): Record<string, string> => {
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(r)) {
      if (typeof v === "string") out[k] = v;
    }
    return out;
  };

  return {
    profile: mergeProfile(raw.profile),
    projects,
    skills,
    certifications,
    copy: {
      id: copyStrings(raw.copy.id),
      en: copyStrings(raw.copy.en),
    },
  };
}

function readCache(): NormalizedContent | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const entry = JSON.parse(raw) as { savedAt?: number; payload?: unknown };
    if (typeof entry.savedAt !== "number" || Date.now() - entry.savedAt > CACHE_TTL_MS) return null;
    return normalize(entry.payload);
  } catch {
    return null;
  }
}

function initialState(): ContentValue {
  const cached = readCache();
  return cached
    ? { ...cached, source: "cache", apiBase: API_BASE }
    : { ...fallbackValue, source: "fallback", apiBase: API_BASE };
}

const ContentContext = createContext<ContentValue>({
  ...fallbackValue,
  source: "fallback",
  apiBase: API_BASE,
});

export function ContentProvider({ children }: { children: ReactNode }) {
  const [value, setValue] = useState<ContentValue>(initialState);

  useEffect(() => {
    if (!API_BASE) return;
    let cancelled = false;
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

    async function load() {
      try {
        if (!API_BASE) return;
        const res = await fetch(`${API_BASE}/api/content`, {
          signal: controller.signal,
          headers: { Accept: "application/json" },
        });
        if (!res.ok) throw new Error(`Content API ${res.status}`);
        const normalized = normalize(await res.json());
        if (!normalized) throw new Error("Invalid content payload");
        localStorage.setItem(CACHE_KEY, JSON.stringify({ savedAt: Date.now(), payload: normalized }));
        if (!cancelled) setValue({ ...normalized, source: "api", apiBase: API_BASE });
      } catch (error) {
        // Cache atau data statis tetap tampil; tidak ada error yang mengganggu pengunjung.
        // Abort karena unmount (StrictMode dev) bukan error produksi.
        if (!cancelled) {
          track("fallback", "content_api");
          reportError(
            error instanceof Error ? `Content API: ${error.message}` : "Content API unavailable",
          );
        }
      } finally {
        window.clearTimeout(timer);
      }
    }

    load();
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      controller.abort();
    };
  }, []);

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export function useContent(): ContentValue {
  return useContext(ContentContext);
}
