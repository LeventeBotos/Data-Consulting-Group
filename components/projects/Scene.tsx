"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import GraphVisual from "./GraphVisual";
import LinesVisual from "./LinesVisual";
import MarkdownVisual, { MarkdownLegend } from "./MarkdownVisual";
import PlatformVisual from "./PlatformVisual";

export type VisualProps = {
  /** False shows the situation before the project, true shows it afterwards. */
  after: boolean;
};

const visuals = {
  retail: {
    Component: MarkdownVisual,
    before: "Fixed price: stock is left over",
    after: "Daily repricing: almost everything sells",
    caption: "Example data",
  },
  graph: {
    Component: GraphVisual,
    before: "Records sit in separate systems",
    after: "Every record is connected",
    caption: "Example data",
  },
  platform: {
    Component: PlatformVisual,
    before: "Separate feeds for every use",
    after: "One platform for every team",
    caption: "Simplified view",
  },
  lines: {
    Component: LinesVisual,
    before: "Line 7 stops without warning",
    after: "Line 7 is repaired in a planned stop",
    caption: "Example vibration signals",
  },
};

type SceneProps = {
  visual: keyof typeof visuals;
  dark?: boolean;
  /** Runs the picture to both edges of the window. */
  bleed?: boolean;
  /** Height classes for the picture. */
  height: string;
};

/** A picture of one project that changes from before to after on scroll. */
export default function Scene({
  visual,
  dark = false,
  bleed = false,
  height,
}: SceneProps) {
  const [after, setAfter] = useState(false);
  const end = useRef<HTMLElement>(null);
  const { Component, ...text } = visuals[visual];
  const inset = bleed && "dcg-section";
  // The retail chart is a dark card with a legend in place of the caption.
  const card = visual === "retail";

  useEffect(() => {
    const target = end.current;
    if (!target) return;
    const observer = new IntersectionObserver(
      ([entry]) =>
        setAfter(entry.isIntersecting || entry.boundingClientRect.top < 0),
      { rootMargin: "0px 0px -15% 0px" },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  return (
    <figure
      className={cn(
        card &&
          "overflow-hidden rounded-2xl border border-white/10 bg-neutral-950 p-5 sm:p-8",
      )}
    >
      <div className={cn("flex items-start justify-between gap-6", inset)}>
        <p
          aria-live="polite"
          className={cn(
            "min-h-10 text-xl font-medium",
            dark ? "text-white" : "text-dcg-ink",
          )}
        >
          {after ? text.after : text.before}
        </p>
        <div
          className={cn(
            "flex shrink-0 rounded-lg p-1",
            dark ? "bg-white/10" : "bg-slate-100",
          )}
        >
          {[false, true].map((value) => (
            <button
              key={String(value)}
              type="button"
              aria-pressed={after === value}
              onClick={() => setAfter(value)}
              className={cn(
                "rounded-md px-3 py-1 text-sm font-medium outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-ring",
                after === value
                  ? dark
                    ? "bg-white text-dcg-ink"
                    : "bg-white text-dcg-ink shadow-sm"
                  : dark
                    ? "text-white/70 hover:text-white"
                    : "text-dcg-slate hover:text-dcg-ink",
              )}
            >
              {value ? "After" : "Before"}
            </button>
          ))}
        </div>
      </div>
      <div className={cn("mt-6", height)}>
        <Component after={after} />
      </div>
      <figcaption
        ref={end}
        className={cn(
          "mt-4 text-sm",
          dark ? "text-white/70" : "text-dcg-slate",
          inset,
        )}
      >
        {card ? <MarkdownLegend after={after} /> : text.caption}
      </figcaption>
    </figure>
  );
}
