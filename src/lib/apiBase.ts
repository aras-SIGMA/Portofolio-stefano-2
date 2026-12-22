/** URL backend diisi lewat VITE_API_URL; kosong saat development lokal tanpa VPS. */
export const API_BASE =
  (import.meta.env.VITE_API_URL as string | undefined)?.trim().replace(/\/+$/, "") || null;
