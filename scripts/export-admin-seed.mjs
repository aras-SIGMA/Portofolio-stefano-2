// Export konten portofolio (src/data/* + src/i18n.tsx) ke JSON untuk seeder Laravel.
// Jalankan: node scripts/export-admin-seed.mjs
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = resolve(root, "admin/database/seeders/data");
mkdirSync(outDir, { recursive: true });

/** Ambil literal JS mulai dari `marker` sampai kurung tutup yang seimbang. */
function extractLiteral(source, marker) {
  const start = source.indexOf(marker);
  if (start === -1) throw new Error(`Marker tidak ditemukan: ${marker}`);
  let i = source.indexOf("{", start) === -1 ? start : source.indexOf("{", start);
  // cari awal literal setelah tanda "=" (lewati anotasi tipe seperti Project[])
  const eq = source.indexOf("=", start + marker.length - 1);
  const from = eq === -1 ? start + marker.length : eq + 1;
  const brace = source.indexOf("{", from);
  const bracket = source.indexOf("[", from);
  if (brace === -1) i = bracket;
  else if (bracket === -1) i = brace;
  else i = Math.min(brace, bracket);

  const open = source[i];
  const close = open === "{" ? "}" : "]";
  let depth = 0;
  let quote = null;
  let out = "";
  for (; i < source.length; i++) {
    const ch = source[i];
    const prev = source[i - 1];
    if (quote) {
      out += ch;
      if (ch === quote && prev !== "\\") quote = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") {
      quote = ch;
      out += ch;
      continue;
    }
    if (ch === open) depth++;
    if (ch === close) depth--;
    out += ch;
    if (depth === 0) break;
  }
  return out.replace(/\s+as\s+const\b/g, "").replace(/\s+satisfies\s+\w+/g, "");
}

function evalLiteral(literal) {
  return new Function(`"use strict"; return (${literal});`)();
}

function read(rel) {
  return readFileSync(resolve(root, rel), "utf8");
}

const profile = evalLiteral(extractLiteral(read("src/data/profile.ts"), "export const profile ="));
const projects = evalLiteral(extractLiteral(read("src/data/projects.ts"), "export const fallbackProjects"));
const skillGroups = evalLiteral(extractLiteral(read("src/data/skills.ts"), "export const skillGroups"));
const certifications = evalLiteral(extractLiteral(read("src/data/certifications.ts"), "export const certifications"));

const i18n = read("src/i18n.tsx");
const id = evalLiteral(extractLiteral(i18n, "const id ="));
const en = evalLiteral(extractLiteral(i18n, "const en: Record<TKey, string> ="));

const copy = Object.keys(id).map((key) => ({
  key,
  group: key.split(".")[0],
  id_text: String(id[key]),
  en_text: String(en[key] ?? id[key]),
}));

const write = (name, data) =>
  writeFileSync(resolve(outDir, name), JSON.stringify(data, null, 2) + "\n", "utf8");

// Fallback statis memakai /screenshots/*; backend menyajikan file yang sama dari disk upload.
const adminProjects = projects.map((p) => ({
  ...p,
  thumbnail: typeof p.thumbnail === "string" && p.thumbnail.startsWith("/screenshots/")
    ? p.thumbnail.replace(/^\/screenshots\//, "/uploads/")
    : p.thumbnail ?? null,
}));

write("profile.json", profile);
write("projects.json", adminProjects);
write("skills.json", skillGroups);
write("certifications.json", certifications);
write("copy.json", copy);

console.log(
  `Seed diekspor: profile, ${projects.length} projects, ${skillGroups.length} skill groups, ${certifications.length} certifications, ${copy.length} copy entries.`,
);
