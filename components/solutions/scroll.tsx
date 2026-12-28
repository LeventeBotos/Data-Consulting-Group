"use client";

import { createContext, useContext, useRef, type ReactNode } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { cn } from "@/lib/utils";

/*
 * Building blocks for pictures and text that are drawn by scrolling. A parent
 * provides a progress value from 0 to 1. `at` is the point where a piece
 * starts, `span` is how much of the progress it takes.
 */

export const ScrollProgress = createContext<MotionValue<number> | null>(null);

export function useStep(at: number, span = 0.15) {
  const progress = useContext(ScrollProgress);
  if (!progress) throw new Error("useStep needs a ScrollProgress parent");
  return useTransform(progress, [at, at + span], [0, 1]);
}

const tags = { div: motion.div, li: motion.li, tr: motion.tr, span: motion.span, p: motion.p };

/** Fades in and moves into place. */
export function Step({
  as = "div",
  at,
  span,
  x = 0,
  y = 16,
  className,
  children,
}: {
  as?: keyof typeof tags;
  at: number;
  span?: number;
  x?: number;
  y?: number;
  className?: string;
  children?: ReactNode;
}) {
  const step = useStep(at, span);
  const Tag = tags[as];
  return (
    <Tag
      className={className}
      style={{
        opacity: step,
        x: useTransform(step, [0, 1], [x, 0]),
        y: useTransform(step, [0, 1], [y, 0]),
      }}
    >
      {children}
    </Tag>
  );
}

/** A thin line or bar that grows from its start. */
export function Line({
  at,
  span,
  vertical,
  className,
  width,
}: {
  at: number;
  span?: number;
  vertical?: boolean;
  className?: string;
  width?: string;
}) {
  const step = useStep(at, span);
  return (
    <motion.span
      aria-hidden
      className={cn("block", vertical ? "origin-top" : "origin-left", className)}
      style={vertical ? { scaleY: step, width } : { scaleX: step, width }}
    />
  );
}

/** A number that counts up. */
export function Count({
  to,
  suffix = "",
  at,
  span = 0.3,
}: {
  to: number;
  suffix?: string;
  at: number;
  span?: number;
}) {
  const step = useStep(at, span);
  const text = useTransform(step, (value) => `${Math.round(value * to)}${suffix}`);
  return <motion.span>{text}</motion.span>;
}

function Word({ at, span, children }: { at: number; span: number; children: string }) {
  const step = useStep(at, span);
  return (
    <motion.span style={{ opacity: useTransform(step, [0, 1], [0.2, 1]) }}>{children}</motion.span>
  );
}

/** Text that goes from faint to full, word by word. */
export function Words({ children, from, to }: { children: string; from: number; to: number }) {
  const words = children.split(" ");
  const size = (to - from) / words.length;
  return words.map((word, index) => (
    <Word key={index} at={from + index * size} span={size}>
      {index < words.length - 1 ? `${word} ` : word}
    </Word>
  ));
}

/** A single line of text that lights up as it moves up the screen. */
export function ScrollText({ children }: { children: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.92", "end 0.6"] });
  const progress = useTransform(() => (reduced ? 1 : scrollYProgress.get()));
  return (
    <ScrollProgress.Provider value={progress}>
      <span ref={ref} className="relative block">
        <Words from={0} to={1}>
          {children}
        </Words>
      </span>
    </ScrollProgress.Provider>
  );
}
