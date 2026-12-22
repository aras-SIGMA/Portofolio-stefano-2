import { useEffect } from "react";
import { API_BASE } from "../lib/apiBase";
import { reportError, track } from "../lib/telemetry";

/** Pageview per hash + tangkap error runtime untuk dashboard admin. */
export function useTelemetry() {
  useEffect(() => {
    if (!API_BASE) return;

    const pageview = () => track("pageview", "pageview");
    pageview();
    window.addEventListener("hashchange", pageview);

    const onError = (event: ErrorEvent) => {
      reportError(event.message || "Unknown script error", {
        file: event.filename ? event.filename.split("/").pop() : undefined,
        line: event.lineno || undefined,
      });
    };
    const onRejection = (event: PromiseRejectionEvent) => {
      const reason = event.reason;
      reportError(reason instanceof Error ? reason.message : String(reason));
    };

    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);

    return () => {
      window.removeEventListener("hashchange", pageview);
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);
}
