import { useEffect, useRef, type ReactNode } from "react";

type LightboxProps = {
  open: boolean;
  onClose: () => void;
  label: string;
  closeLabel: string;
  onPrev?: () => void;
  onNext?: () => void;
  prevLabel?: string;
  nextLabel?: string;
  children: ReactNode;
};

export function Lightbox({
  open,
  onClose,
  label,
  closeLabel,
  onPrev,
  onNext,
  prevLabel,
  nextLabel,
  children,
}: LightboxProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const handlers = useRef({ onClose, onPrev, onNext });
  handlers.current = { onClose, onPrev, onNext };

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") handlers.current.onClose();
      else if (event.key === "ArrowLeft") handlers.current.onPrev?.();
      else if (event.key === "ArrowRight") handlers.current.onNext?.();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm sm:p-8"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className="relative max-h-full w-full max-w-5xl overflow-y-auto rounded-2xl border border-surface-border bg-surface-card p-4 shadow-2xl sm:p-6"
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label={closeLabel}
          className="absolute right-3 top-3 z-10 grid size-9 place-items-center rounded-full border border-surface-border bg-surface-card text-lg text-text-main transition hover:bg-accent-soft"
        >
          ✕
        </button>
        {children}
        {(onPrev || onNext) && (
          <div className="mt-4 flex items-center justify-between gap-3 border-t border-surface-border pt-4">
            <button
              type="button"
              onClick={onPrev}
              disabled={!onPrev}
              aria-label={prevLabel}
              className="rounded-lg border border-surface-border px-3 py-1.5 text-sm text-text-main transition hover:bg-accent-soft disabled:opacity-40"
            >
              ← {prevLabel}
            </button>
            <button
              type="button"
              onClick={onNext}
              disabled={!onNext}
              aria-label={nextLabel}
              className="rounded-lg border border-surface-border px-3 py-1.5 text-sm text-text-main transition hover:bg-accent-soft disabled:opacity-40"
            >
              {nextLabel} →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
