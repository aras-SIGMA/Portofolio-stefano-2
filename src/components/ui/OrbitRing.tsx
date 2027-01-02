import { useLayoutEffect, useRef } from "react";
import "./orbit-ring.css";

const CODE_ICON =
  '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5.5 4.5L2 8l3.5 3.5M10.5 4.5L14 8l-3.5 3.5"/></svg>';
const PHONE_ICON =
  '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="1.8" width="8" height="12.4" rx="1.8"/><path d="M7.2 11.8h1.6"/></svg>';
const LAYER_ICON =
  '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2.2L2.2 5.4 8 8.6l5.8-3.2L8 2.2zM2.2 8.2L8 11.4l5.8-3.2M2.2 10.8L8 14l5.8-3.2"/></svg>';
const SPARK_ICON =
  '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2v3M8 11v3M2 8h3M11 8h3M3.8 3.8l2 2M10.2 10.2l2 2M12.2 3.8l-2 2M5.8 10.2l-2 2"/></svg>';

type CardExtra = { icon: string; title: string; subtitle: string };
type PanelSpec =
  | [number, number, number, number, "card", CardExtra]
  | [number, number, number, number, "tile", string]
  | [number, number, number, number, "glass" | "tonal"];

// [angleDeg, arcDeg, yOffsetPx, heightPx, kind, extra]
const PANELS: PanelSpec[] = [
  [-18, 32, -30, 78, "card", { icon: CODE_ICON, title: "React & TS", subtitle: "Interactive web UI" }],
  [-4, 30, 86, 72, "card", { icon: PHONE_ICON, title: "Flutter", subtitle: "Android & cross-platform" }],
  [44, 34, 38, 74, "card", { icon: LAYER_ICON, title: "Laravel & Node", subtitle: "REST API & Auth" }],
  [-44, 28, 76, 82, "tile", "/screenshots/dinely.webp"],
  [42, 26, 132, 68, "tile", "/screenshots/picflow.webp"],
  [-102, 26, -24, 82, "card", { icon: SPARK_ICON, title: "Cleano POS", subtitle: "Smart laundry app" }],
  [110, 22, -18, 82, "tonal"],
  [-104, 22, 82, 68, "tile", "/screenshots/ai-rps.webp"],
  [-130, 18, 66, 72, "glass"],
  [116, 28, 102, 68, "card", { icon: CODE_ICON, title: "Dinely", subtitle: "Multi-tenant SaaS" }],
  [152, 24, -24, 82, "card", { icon: LAYER_ICON, title: "UI Systems", subtitle: "Responsive & accessible" }],
  [178, 24, 64, 76, "tile", "/screenshots/cleano.webp"],
  [-152, 22, -20, 88, "glass"],
  [-176, 18, 126, 52, "glass"],
];

function buildPanelHtml(spec: PanelSpec, width: string): string {
  const H = spec[3];
  const kind = spec[4];
  if (kind === "card") {
    const extra = spec[5];
    return `<div class="orbit-panel glass" style="width:${width}px;height:${H}px"><div class="orbit-ct"><span class="orbit-dot">${extra.icon}</span><b style="top:${H / 2 - 17}px">${extra.title}</b><small style="top:${H / 2 + 5}px">${extra.subtitle}</small></div></div>`;
  }
  if (kind === "tile") {
    const src = spec[5];
    return `<div class="orbit-panel tile" style="width:${width}px;height:${H}px;background-image:url(${src})"></div>`;
  }
  return `<div class="orbit-panel ${kind}" style="width:${width}px;height:${H}px"></div>`;
}

export interface OrbitRingProps {
  avatarUrl: string;
  avatarAlt: string;
  /** Seconds per full 360-degree revolution. */
  ringSeconds?: number;
  reducedMotion?: boolean;
}

export function OrbitRing({
  avatarUrl,
  avatarAlt,
  ringSeconds = 48,
  reducedMotion = false,
}: OrbitRingProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const spinRef = useRef<HTMLDivElement>(null);

  // Skala halus mengikuti lebar kontainer agar tetap utuh dari mobile sampai desktop
  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const update = (w: number) => {
      const scale = Math.min(1, Math.max(0.56, w / 820));
      el.style.setProperty("--orbit-scale", scale.toFixed(3));
    };
    update(el.getBoundingClientRect().width);
    const ro = new ResizeObserver(([entry]) => update(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Bangun panel melengkung 3D pada silinder radius R dan putar lewat requestAnimationFrame
  useLayoutEffect(() => {
    const spin = spinRef.current;
    if (!spin || !spin.parentElement) return;

    const R = 310;
    const MAX_STEP = 3.8;
    const SPEED = 360 / ringSeconds;

    spin.innerHTML = "";
    spin.parentElement.querySelector(".orbit-track")?.remove();

    const track = document.createElement("div");
    track.className = "orbit-track";
    track.style.cssText = `width:${2 * (R + 4)}px;height:${2 * (R + 4)}px;left:${-(R + 4)}px;top:${-(R + 4)}px;transform:translateY(-44px) rotateX(90deg)`;
    spin.parentElement.insertBefore(track, spin);

    const panels = PANELS.map((spec) => {
      const [phi, arc, y, H] = spec;
      const segments = Math.ceil(arc / MAX_STEP);
      const step = arc / segments;
      const rad = Math.PI / 180;
      const width = R * arc * rad;
      const slice = width / segments;
      const chord = 2 * R * Math.sin((step * rad) / 2) + 1.2;

      const el = document.createElement("div");
      el.className = "orbit-pnl";
      let html = "";
      const innerHtml = buildPanelHtml(spec, width.toFixed(1));
      const zDist = (R * Math.cos((step * rad) / 2)).toFixed(2);

      for (let i = 0; i < segments; i++) {
        const angle = phi - arc / 2 + step * (i + 0.5);
        const offsetX = -(i * slice) - (chord - slice) / 2;
        html += `<div class="orbit-slice" style="width:${chord.toFixed(2)}px;height:${H}px;left:${(-chord / 2).toFixed(2)}px;top:${y - H / 2}px;transform:rotateY(${angle.toFixed(3)}deg) translateZ(${zDist}px)"><div style="position:absolute;top:0;left:${offsetX.toFixed(2)}px">${innerHtml}</div></div>`;
      }
      el.innerHTML = html;
      spin.appendChild(el);
      return { el, phi, back: null as boolean | null };
    });

    const place = (angleDeg: number) => {
      spin.style.transform = `rotateY(${angleDeg.toFixed(2)}deg)`;
      for (const p of panels) {
        const isBack = Math.cos(((p.phi + angleDeg) * Math.PI) / 180) < 0.02;
        if (isBack !== p.back) {
          p.back = isBack;
          p.el.classList.toggle("bk", isBack);
        }
      }
    };

    place(0);
    if (reducedMotion) return () => track.remove();

    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      place(((now - t0) / 1000) * SPEED);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      track.remove();
    };
  }, [ringSeconds, reducedMotion]);

  return (
    <div ref={stageRef} className="orbit-stage" aria-hidden="true">
      <div className="orbit-world">
        <div className="orbit-portrait-wrap">
          <img src={avatarUrl} alt={avatarAlt} className="orbit-portrait-img" />
        </div>
        <div className="orbit-tilt">
          <div className="orbit-spin" ref={spinRef} />
        </div>
      </div>
    </div>
  );
}

export default OrbitRing;
