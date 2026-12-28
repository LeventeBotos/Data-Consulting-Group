import { cn } from "@/lib/utils";
import type { VisualProps } from "./Scene";
import styles from "./visuals.module.css";

const sources = ["Legacy databases", "Business apps", "Event streams", "Documents"];
const layers = ["Governed access", "Curated data", "Raw data"];
const uses = ["Dashboards", "Analytics", "AI products"];

/** Vertical centre of item `index` when `count` items share the height equally. */
const centre = (index: number, count: number) => ((index + 0.5) / count) * 100;

const curve = (from: number, to: number) =>
  `M0 ${from.toFixed(2)} C50 ${from.toFixed(2)} 50 ${to.toFixed(2)} 100 ${to.toFixed(2)}`;

const directFeeds = sources.flatMap((_, s) =>
  uses.map((_, u) => curve(centre(s, sources.length), centre(u, uses.length))),
);

/** Curves between two columns. Moving dashes show the direction of flow. */
function Links({ paths, flowing = false }: { paths: string[]; flowing?: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className="h-full w-full"
      fill="none"
    >
      {paths.map((d) => (
        <g key={d}>
          <path d={d} vectorEffect="non-scaling-stroke" className="stroke-slate-400" />
          {flowing ? (
            <path
              d={d}
              vectorEffect="non-scaling-stroke"
              strokeWidth={2}
              className={cn("stroke-dcg-blue", styles.flow)}
            />
          ) : null}
        </g>
      ))}
    </svg>
  );
}

function Column({ items }: { items: string[] }) {
  return (
    <ul className="flex h-full flex-col">
      {items.map((item) => (
        <li key={item} className="flex flex-1 items-center">
          <span className="w-full rounded-md border border-slate-400 bg-white px-2 py-3 text-center text-xs text-dcg-ink sm:text-sm">
            {item}
          </span>
        </li>
      ))}
    </ul>
  );
}

export default function PlatformVisual({ after }: VisualProps) {
  return (
    <div className="grid h-full grid-cols-[1.1fr_2.2fr_1.1fr] sm:grid-cols-[1fr_2.2fr_1fr]">
      <Column items={sources} />
      <div className="relative">
        <div
          className={cn(
            "absolute inset-0 transition-opacity duration-500",
            after && "opacity-0",
          )}
        >
          <Links paths={directFeeds} />
        </div>
        <div
          aria-hidden={!after}
          className={cn(
            "absolute inset-0 grid grid-cols-[0.6fr_1.2fr_0.6fr] transition-opacity duration-700",
            after ? "delay-200" : "opacity-0",
          )}
        >
          <Links flowing paths={sources.map((_, i) => curve(centre(i, sources.length), 50))} />
          <ul className="flex flex-col gap-1 self-center overflow-hidden rounded-lg text-center text-xs text-white sm:text-sm">
            {layers.map((layer, index) => (
              <li
                key={layer}
                className={cn(
                  "flex h-20 items-center justify-center px-2 sm:h-24",
                  ["bg-slate-900", "bg-slate-700", "bg-slate-500"][index],
                )}
              >
                {layer}
              </li>
            ))}
          </ul>
          <Links flowing paths={uses.map((_, i) => curve(50, centre(i, uses.length)))} />
        </div>
      </div>
      <Column items={uses} />
    </div>
  );
}
