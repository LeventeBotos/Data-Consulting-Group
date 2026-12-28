"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import type { VisualProps } from "./Scene";

const systems = ["Asset register", "Maintenance", "Operations log"];

// Positions are percentages of the drawing area: `before` groups each record
// under the system that holds it, `after` places it in the graph.
const nodes = {
  line: { label: "Line 3", before: [17, 34], after: [12, 8] },
  pump: { label: "Pump P-204", before: [17, 62], after: [27, 38] },
  part: { label: "Bearing", before: [17, 90], after: [48, 6] },
  order: { label: "Work order", before: [50, 34], after: [80, 42] },
  supplier: { label: "Supplier", before: [50, 62], after: [85, 14] },
  manual: { label: "Manual", before: [50, 90], after: [86, 84] },
  sensor: { label: "Vibration sensor", before: [82, 34], after: [20, 76] },
  incident: { label: "Incident 118", before: [82, 62], after: [54, 62] },
  shift: { label: "Night shift", before: [82, 90], after: [48, 92] },
} as const;

type NodeId = keyof typeof nodes;

const relations: [NodeId, NodeId][] = [
  ["pump", "line"],
  ["part", "pump"],
  ["supplier", "part"],
  ["sensor", "pump"],
  ["pump", "incident"],
  ["order", "incident"],
  ["order", "part"],
  ["shift", "incident"],
  ["manual", "incident"],
];

const nodeIds = Object.keys(nodes) as NodeId[];

export default function GraphVisual({ after }: VisualProps) {
  const [active, setActive] = useState<NodeId>("incident");
  const linked = relations.filter(([a, b]) => a === active || b === active);
  const near = new Set(linked.flatMap(([a, b]) => [a, b]));

  return (
    <div className="flex h-full flex-col">
      <div className="relative min-h-0 flex-1 [container-type:size]">
        <div
          aria-hidden={after}
          className={cn(
            "absolute inset-0 grid grid-cols-3 gap-2 transition-opacity duration-500",
            after && "opacity-0",
          )}
        >
          {systems.map((system) => (
            <p
              key={system}
              className="border-t border-slate-300 pt-3 text-center text-xs text-dcg-slate sm:text-sm"
            >
              {system}
            </p>
          ))}
        </div>
        <svg
          aria-hidden
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className={cn(
            "absolute inset-0 h-full w-full transition-opacity",
            after ? "opacity-100 delay-500 duration-500" : "opacity-0 duration-200",
          )}
        >
          {relations.map(([a, b]) => {
            const on = a === active || b === active;
            return (
              <line
                key={a + b}
                x1={nodes[a].after[0]}
                y1={nodes[a].after[1]}
                x2={nodes[b].after[0]}
                y2={nodes[b].after[1]}
                vectorEffect="non-scaling-stroke"
                strokeWidth={on ? 2 : 1}
                className={cn(
                  "transition-[stroke] duration-200",
                  on ? "stroke-dcg-blue" : "stroke-slate-300",
                )}
              />
            );
          })}
        </svg>
        {nodeIds.map((id) => {
          const [x, y] = after ? nodes[id].after : nodes[id].before;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={id === active}
              onClick={() => setActive(id)}
              onMouseEnter={() => setActive(id)}
              onFocus={() => setActive(id)}
              style={{
                transform: `translate(calc(${x}cqw - 50%), calc(${y}cqh - 50%))`,
              }}
              className={cn(
                "absolute left-0 top-0 whitespace-nowrap rounded-md border px-2 py-1.5 text-xs outline-none transition-[transform,background-color,border-color,color] duration-700 ease-in-out focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none sm:px-3 sm:py-2 sm:text-sm",
                after && id === active
                  ? "border-dcg-ink bg-dcg-ink text-white"
                  : after && near.has(id)
                    ? "border-dcg-blue bg-white text-dcg-ink"
                    : "border-slate-300 bg-white text-dcg-ink",
              )}
            >
              {nodes[id].label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
