import { API_BASE } from "./apiBase";

export type TrackType = "pageview" | "click" | "fallback";

let cachedSessionId: string | undefined;

function sessionId(): string | undefined {
  if (!API_BASE) return undefined;
  if (cachedSessionId) return cachedSessionId;
  try {
    let id = sessionStorage.getItem("portfolio:sid");
    if (!id) {
      id =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      sessionStorage.setItem("portfolio:sid", id);
    }
    cachedSessionId = id.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 64) || undefined;
    return cachedSessionId;
  } catch {
    return undefined;
  }
}

/** Kirim payload kecil ke backend admin; gagal kirim tidak boleh mengganggu pengunjung. */
function send(path: string, body: Record<string, unknown>): void {
  if (!API_BASE) return;
  try {
    // credentials: 'omit' agar kompatibel dengan ACAO '*' pada endpoint publik.
    void fetch(`${API_BASE}${path}`, {
      method: "POST",
      credentials: "omit",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Telemetri bersifat best-effort.
  }
}

export function track(
  type: TrackType,
  event: string,
  extra?: Record<string, unknown>,
): void {
  const path = typeof location !== "undefined" ? location.hash || "/" : "/";
  const referrer = typeof document !== "undefined" ? document.referrer || undefined : undefined;
  send("/api/track", { type, event, path, referrer, session_id: sessionId(), meta: extra });
}

export function reportError(message: string, context?: Record<string, unknown>): void {
  const path = typeof location !== "undefined" ? location.hash || "/" : "/";
  send("/api/errors", {
    source: "portfolio",
    message: message.slice(0, 500),
    path,
    context,
  });
}
