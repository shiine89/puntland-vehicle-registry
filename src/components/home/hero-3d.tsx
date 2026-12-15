import { useEffect, useRef, useState } from "react";
import { AlertTriangle, BadgeCheck, History } from "lucide-react";
import { Plate } from "@/components/brand/plate";
import { LogoMark } from "@/components/brand/logo";
import { useI18n } from "@/lib/i18n/context";
import { maskPlate } from "@/lib/plate";

// Example plates on the public home page may belong to real people, so the
// first character is always hidden.
const PLATES = ["UW968", "GW215", "BS730", "GK482"].map(maskPlate);
const MAX_TILT_X = 12; // degrees
const MAX_TILT_Y = 16;

/**
 * Interactive 3D verification scene built with CSS 3D transforms (no WebGL,
 * no extra dependency). The rig tilts toward the pointer and a sheen follows
 * it; layers sit at different depths so the tilt reads as parallax. When
 * idle the scene drifts slowly. Reduced motion: static, no tilt, no cycling.
 */
export function Hero3D() {
  const { t } = useI18n();
  const sceneRef = useRef<HTMLDivElement>(null);
  const rigRef = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  const [plateIndex, setPlateIndex] = useState(0);
  const [interacting, setInteracting] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Cycle sample plates; paused while the user is interacting.
  useEffect(() => {
    if (reduced || interacting) return;
    const id = window.setInterval(() => setPlateIndex((i) => (i + 1) % PLATES.length), 3600);
    return () => window.clearInterval(id);
  }, [reduced, interacting]);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  function onPointerMove(e: React.PointerEvent) {
    if (reduced || e.pointerType === "touch") return;
    const scene = sceneRef.current;
    const rig = rigRef.current;
    if (!scene || !rig) return;
    const r = scene.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    cancelAnimationFrame(frame.current);
    // Write CSS variables directly: no React re-render per pointer move.
    frame.current = requestAnimationFrame(() => {
      rig.style.setProperty("--rx", `${(-py * MAX_TILT_X).toFixed(2)}deg`);
      rig.style.setProperty("--ry", `${(px * MAX_TILT_Y).toFixed(2)}deg`);
      rig.style.setProperty("--mx", `${((px + 0.5) * 100).toFixed(1)}%`);
      rig.style.setProperty("--my", `${((py + 0.5) * 100).toFixed(1)}%`);
    });
  }

  function onPointerEnter(e: React.PointerEvent) {
    if (!reduced && e.pointerType !== "touch") setInteracting(true);
  }

  function onPointerLeave() {
    setInteracting(false);
    const rig = rigRef.current;
    if (!rig) return;
    rig.style.setProperty("--rx", "0deg");
    rig.style.setProperty("--ry", "0deg");
  }

  const plate = PLATES[plateIndex];

  return (
    <div
      ref={sceneRef}
      onPointerMove={onPointerMove}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      className="relative mx-auto h-[360px] w-full max-w-[520px] select-none [perspective:1100px] sm:h-[420px]"
      aria-hidden
    >
      {/* Road floor */}
      <div className="pointer-events-none absolute inset-x-[-25%] bottom-[-8%] h-[62%] overflow-hidden [mask-image:radial-gradient(ellipse_at_50%_30%,black_25%,transparent_70%)] [transform:rotateX(72deg)] [transform-origin:50%_100%]">
        <div className={`road-grid absolute inset-x-0 -top-12 h-[calc(100%+48px)] ${reduced ? "[animation:none]" : ""}`} />
      </div>

      <div className={`absolute inset-0 ${reduced || interacting ? "" : "hero-drift"}`} style={{ transformStyle: "preserve-3d" }}>
        <div
          ref={rigRef}
          className="absolute inset-0 transition-transform duration-300 ease-out"
          style={{ transformStyle: "preserve-3d", transform: "rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg))" }}
        >
          {/* Certificate card (back layer) */}
          <div
            className="absolute left-1/2 top-[8%] w-[78%] -translate-x-1/2 rounded-2xl border border-border bg-card/90 p-5 shadow-2xl backdrop-blur"
            style={{ transform: "translateZ(-70px)" }}
          >
            <div className="flex items-center gap-3">
              <LogoMark className="h-9 w-9" />
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold">{t("hero3d.cert")}</div>
                <div className="font-mono text-[10px] text-muted-foreground">PL · {plate}</div>
              </div>
              <QrMotif className="ml-auto h-14 w-14 shrink-0" />
            </div>
            <div className="mt-4 space-y-2">
              <div className="h-2 w-3/4 rounded bg-muted" />
              <div className="h-2 w-1/2 rounded bg-muted" />
              <div className="h-2 w-2/3 rounded bg-muted" />
            </div>
          </div>

          {/* Plate (front layer) */}
          <div className="absolute left-1/2 top-[46%] -translate-x-1/2" style={{ transform: "translateZ(70px)", transformStyle: "preserve-3d" }}>
            <div className="relative rounded-lg shadow-[0_30px_60px_-20px_rgba(0,40,100,0.45)]">
              <div key={plate} className={reduced ? "" : "plate-in"}>
                <Plate plate={plate} size="lg" />
              </div>
              <div className="plate-sheen pointer-events-none absolute inset-0 rounded-lg" />
            </div>
          </div>

          {/* Floating status chips at different depths */}
          <Chip pos="left-[0%] top-[36%]" tone="text-secondary" z={120} delay="0s">
            <BadgeCheck className="h-4 w-4" /> {t("hero3d.verified")}
          </Chip>
          <Chip pos="right-[0%] top-[2%]" tone="text-primary" z={100} delay="1.2s">
            <History className="h-4 w-4" /> {t("hero3d.owners", { n: 3 })}
          </Chip>
          <Chip pos="bottom-[10%] right-[4%]" tone="text-destructive" z={90} delay="2.1s">
            <AlertTriangle className="h-4 w-4" /> {t("hero3d.alert")}
          </Chip>
        </div>
      </div>

      {!reduced && (
        <div className="pointer-events-none absolute bottom-0 left-1/2 hidden -translate-x-1/2 font-mono text-[10px] uppercase tracking-wider text-muted-foreground/70 md:block">
          {t("hero3d.hint")}
        </div>
      )}
    </div>
  );
}

function Chip({ pos, tone, z, delay, children }: { pos: string; tone: string; z: number; delay: string; children: React.ReactNode }) {
  return (
    <div className={`absolute ${pos}`} style={{ transform: `translateZ(${z}px)` }}>
      <div
        className={`chip-float glass inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold shadow-lg ${tone}`}
        style={{ animationDelay: delay }}
      >
        {children}
      </div>
    </div>
  );
}

/** Decorative QR-like pattern (not a scannable code). */
function QrMotif({ className }: { className: string }) {
  const cells = [
    "1110111", "1010101", "1110111", "0001000", "1101011", "0110110", "1011101",
  ];
  return (
    <svg viewBox="0 0 7 7" className={className} shapeRendering="crispEdges">
      {cells.flatMap((row, y) => [...row].map((c, x) => (c === "1" ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="currentColor" /> : null)))}
    </svg>
  );
}
