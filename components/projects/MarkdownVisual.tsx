"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import type { VisualProps } from "./Scene";

const FIXED_PRICE = 3;
const BARS_PER_DAY = 3;

// Example figures for one fresh product over a seven-day shelf life.
const days = [
  { price: 3.0, stock: 100, fixed: 100 },
  { price: 3.0, stock: 84, fixed: 87 },
  { price: 3.0, stock: 67, fixed: 75 },
  { price: 2.7, stock: 48, fixed: 64 },
  { price: 2.4, stock: 29, fixed: 54 },
  { price: 1.95, stock: 13, fixed: 45 },
  { price: 1.5, stock: 3, fixed: 37 },
];
const closing = { stock: 0, fixed: 30 };

/** Stock at each bar of a day, on a straight line to the next morning. */
const bars = days.map((day, index) => {
  const next = days[index + 1] ?? closing;
  return Array.from({ length: BARS_PER_DAY }, (_, bar) => {
    const part = bar / BARS_PER_DAY;
    return {
      stock: day.stock + (next.stock - day.stock) * part,
      fixed: day.fixed + (next.fixed - day.fixed) * part,
    };
  });
});

const RED = "#ff4433";
const GREEN = "#5ff2ae";
const fade = (end: number) =>
  `linear-gradient(to bottom, #000 15%, rgb(0 0 0 / ${end}))`;

export default function MarkdownVisual({ after }: VisualProps) {
  const [active, setActive] = useState<number | null>(null);
  const colour = after ? GREEN : RED;
  const shown = days.map((day) => ({
    price: after ? day.price : FIXED_PRICE,
    stock: after ? day.stock : day.fixed,
  }));
  const current = active ?? days.length - 1;
  const saved = days[current].fixed - days[current].stock;

  return (
    <div className="flex h-full flex-col">
      <dl className="grid grid-cols-2 gap-6 sm:flex sm:gap-12">
        <Figure
          label={`Stock left, day ${current + 1}`}
          value={`${shown[current].stock}%`}
          note={
            after && saved > 0
              ? `${saved} points less than at a fixed price`
              : undefined
          }
        />
        <Figure
          label={`Price, day ${current + 1}`}
          value={`£${shown[current].price.toFixed(2)}`}
        />
      </dl>

      <div
        className="mt-6 grid min-h-0 flex-1 grid-cols-7"
        onPointerLeave={(event) => {
          // A finger always "leaves"; keep the day it tapped.
          if (event.pointerType === "mouse") setActive(null);
        }}
      >
        {days.map((_, index) => {
          const { price, stock } = shown[index];
          const dimmed = active !== null && active !== index;
          return (
            <button
              key={index}
              type="button"
              aria-label={`Day ${index + 1}: price £${price.toFixed(2)}, ${stock}% of stock left`}
              onClick={() => setActive(index)}
              onMouseEnter={() => setActive(index)}
              onFocus={() => setActive(index)}
              onBlur={() => setActive(null)}
              className="flex h-full min-w-0 cursor-default flex-col rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            >
              <span
                className={cn(
                  "relative w-full flex-1 transition-opacity duration-300",
                  dimmed && "opacity-40",
                )}
              >
                {/* The light the bars throw on the card. */}
                <span
                  className="pointer-events-none absolute inset-x-0 bottom-0 opacity-35 blur-2xl transition-[height] duration-700 ease-out motion-reduce:transition-none"
                  style={{ height: `${stock}%` }}
                >
                  {/* Masked inside the blur, so the light has no hard edge. */}
                  <span
                    className="absolute inset-0 transition-colors duration-700"
                    style={{
                      backgroundColor: colour,
                      maskImage: fade(0),
                      WebkitMaskImage: fade(0),
                    }}
                  />
                </span>
                <span className="absolute inset-0 grid grid-cols-3">
                  {bars[index].map((bar, position) => (
                    <span key={position} className="relative">
                      {/* Stock that would be left at the fixed price. */}
                      <span
                        className={cn(
                          "absolute bottom-0 left-1/2 w-1/2 max-w-5 -translate-x-1/2 rounded-full bg-white/15 transition-opacity duration-500",
                          !after && "opacity-0",
                        )}
                        style={{ height: `${bar.fixed}%` }}
                      />
                      <span
                        className="absolute bottom-0 left-1/2 w-1/2 max-w-5 -translate-x-1/2 overflow-hidden rounded-full bg-neutral-950 transition-[height] duration-700 ease-out motion-reduce:transition-none"
                        style={{
                          height: `${after ? bar.stock : bar.fixed}%`,
                          transitionDelay: `${(index * BARS_PER_DAY + position) * 15}ms`,
                        }}
                      >
                        <span
                          className="absolute inset-0 transition-colors duration-700"
                          style={{
                            backgroundColor: colour,
                            maskImage: fade(0.12),
                            WebkitMaskImage: fade(0.12),
                          }}
                        />
                      </span>
                    </span>
                  ))}
                </span>
              </span>
              <span
                className={cn(
                  "w-full pt-4 text-center font-mono text-xs tabular-nums transition-colors duration-200",
                  active === index ? "text-white" : "text-white/60",
                )}
              >
                <span className="hidden sm:inline">Day </span>
                {index + 1}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Figure({
  label,
  value,
  note,
}: {
  label: string;
  value: string;
  note?: string;
}) {
  return (
    <div className="min-h-[6.5rem] sm:min-h-24 sm:min-w-60">
      <dt className="text-sm text-white/60">{label}</dt>
      <dd className="mt-1 font-mono text-3xl font-medium tabular-nums tracking-tight text-white sm:text-4xl">
        {value}
      </dd>
      {note && (
        <dd className="mt-1 text-xs text-white/60 sm:text-sm">{note}</dd>
      )}
    </div>
  );
}

export function MarkdownLegend({ after }: VisualProps) {
  return (
    <span className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-white/60">
      <span className="flex items-center gap-2">
        <span
          className="h-3 w-1 rounded-full"
          style={{ backgroundColor: after ? GREEN : RED }}
        />
        Stock left
      </span>
      {after && (
        <span className="flex items-center gap-2">
          <span className="h-3 w-1 rounded-full bg-white/30" />
          At a fixed price
        </span>
      )}
      <span className="sm:ml-auto">Example data</span>
    </span>
  );
}
