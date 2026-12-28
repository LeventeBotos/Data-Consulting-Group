import { cn } from "@/lib/utils";
import type { VisualProps } from "./Scene";
import styles from "./visuals.module.css";

const LINE_COUNT = 12;
const FLAGGED = 7;
const POINTS = 160;
const ROW = 20;
const TOP = 28;
const HEIGHT = TOP + LINE_COUNT * ROW;

// Moments on the flagged line, as shares of the timeline.
const DRIFT_STARTS = 0.3;
const ALERT = 0.56;
const REPAIRED = 0.68;
const BREAKDOWN = 0.76;

/** How strongly a line vibrates at time `t`: 1 is normal, 0 is standing still. */
const healthy = () => 1;
const drift = (t: number) => 1 + Math.max(0, t - DRIFT_STARTS) ** 1.5 * 11;
const breaksDown = (t: number) => (t < BREAKDOWN ? drift(t) : 0);
const repaired = (t: number) => (t < ALERT ? drift(t) : t < REPAIRED ? 0 : 1);

/** Example vibration trace. Deterministic, so server and client markup match. */
function trace(line: number, strength: (t: number) => number) {
  const base = TOP + (line - 0.5) * ROW;
  const points = Array.from({ length: POINTS + 1 }, (_, i) => {
    const t = i / POINTS;
    const wave =
      Math.sin(i * 0.9 + line * 2.1) * 1.6 +
      Math.sin(i * 0.37 * (1 + line * 0.05) + line) * 1.8 +
      Math.sin(i * 1.9 + line * 5) * 1.1;
    return `${(t * 100).toFixed(2)} ${(base + wave * strength(t)).toFixed(1)}`;
  });
  return `M${points.join("L")}`;
}

const lines = Array.from({ length: LINE_COUNT }, (_, i) => i + 1);
const healthyTraces = lines
  .filter((line) => line !== FLAGGED)
  .map((line) => trace(line, healthy));
const breakdownTrace = trace(FLAGGED, breaksDown);
const repairedTrace = trace(FLAGGED, repaired);

export default function LinesVisual({ after }: VisualProps) {
  const marker = after
    ? { at: ALERT, label: "Maintenance alert" }
    : { at: BREAKDOWN, label: "Unplanned stop" };

  return (
    <div className="flex h-full gap-3 pl-4 md:pl-6">
      <div className="relative w-12 shrink-0 text-xs tabular-nums" aria-hidden>
        {lines.map((line) => (
          <span
            key={line}
            style={{ top: `${((TOP + (line - 0.5) * ROW) / HEIGHT) * 100}%` }}
            className={cn(
              "absolute left-0 -translate-y-1/2",
              line === FLAGGED ? "font-medium text-white" : "text-white/60",
            )}
          >
            Line {line}
          </span>
        ))}
      </div>
      <div className="relative min-w-0 flex-1">
        <svg
          aria-hidden
          viewBox={`0 0 100 ${HEIGHT}`}
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
          fill="none"
        >
          {healthyTraces.map((d) => (
            <path
              key={d}
              d={d}
              vectorEffect="non-scaling-stroke"
              className="stroke-white/30"
            />
          ))}
        </svg>
        {/* Keyed so the signal plays again from the left on every change. */}
        <div key={String(after)} className={cn("absolute inset-0", styles.reveal)}>
          <svg
            aria-hidden
            viewBox={`0 0 100 ${HEIGHT}`}
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full"
            fill="none"
          >
            <path
              d={after ? repairedTrace : breakdownTrace}
              vectorEffect="non-scaling-stroke"
              strokeWidth={2}
              strokeLinejoin="round"
              className="stroke-dcg-blue"
            />
          </svg>
          <div
            className="absolute inset-y-0 border-l border-dashed border-white/60"
            style={{ left: `${marker.at * 100}%` }}
          >
            <span className="absolute right-2 top-0 whitespace-nowrap text-sm text-white">
              {marker.label}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
