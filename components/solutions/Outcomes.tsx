"use client";

import { useEffect, useRef, useState, type ComponentType, type RefObject } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useTransform,
  type MotionValue,
} from "motion/react";
import { cn } from "@/lib/utils";
import { outcomeVisuals } from "./OutcomeVisuals";
import { ScrollProgress, Words } from "./scroll";
import styles from "./Outcomes.module.css";

type Outcome = { title: string; description: string };
type Mode = "rows" | "pinned" | "static";

/** Same condition as in Outcomes.module.css. */
const PINNED = "(min-width: 900px) and (min-height: 640px)";
const REDUCED = "(prefers-reduced-motion: reduce)";

const clamp = (value: number) => Math.min(1, Math.max(0, value));

function useMode(): Mode {
  const [mode, setMode] = useState<Mode>("rows");
  useEffect(() => {
    const pinned = window.matchMedia(PINNED);
    const reduced = window.matchMedia(REDUCED);
    const update = () =>
      setMode(reduced.matches ? "static" : pinned.matches ? "pinned" : "rows");
    update();
    pinned.addEventListener("change", update);
    reduced.addEventListener("change", update);
    return () => {
      pinned.removeEventListener("change", update);
      reduced.removeEventListener("change", update);
    };
  }, []);
  return mode;
}

/** Moves a value towards its target with a short, soft delay. */
function follow(value: MotionValue<number>, target: number, delta: number) {
  const gap = target - value.get();
  if (gap === 0) return;
  value.set(Math.abs(gap) < 0.001 ? target : value.get() + gap * (1 - Math.exp(-delta / 80)));
}

/** 0 when the top of an element enters the screen, 1 when all of it is in. */
function entered(ref: RefObject<HTMLElement | null>) {
  if (!ref.current) return 0;
  const { top, height } = ref.current.getBoundingClientRect();
  return clamp((window.innerHeight * 0.85 - top) / Math.max(height, 1));
}

/** One part of the rail. The gradient runs over all parts together. */
function RailSegment({
  index,
  count,
  position,
}: {
  index: number;
  count: number;
  position: MotionValue<number>;
}) {
  const clipPath = useTransform(
    position,
    (value) => `inset(0 0 ${(1 - clamp(value - index)) * 100}% 0)`,
  );
  return (
    <span className="block h-16 w-0.5 bg-slate-200">
      <motion.span
        className="block h-full w-full bg-[image:var(--gradient-down)]"
        style={{
          clipPath,
          backgroundSize: `100% ${count * 100}%`,
          backgroundPosition: `0 ${(index / Math.max(count - 1, 1)) * 100}%`,
        }}
      />
    </span>
  );
}

function OutcomeItem({
  outcome,
  Visual,
  index,
  active,
  position,
  mode,
}: {
  outcome: Outcome;
  Visual?: ComponentType;
  index: number;
  active: number;
  position: MotionValue<number>;
  mode: Mode;
}) {
  const text = useRef<HTMLDivElement>(null);
  const picture = useRef<HTMLDivElement>(null);
  const textProgress = useMotionValue(0);
  const pictureProgress = useMotionValue(0);

  useAnimationFrame((_, delta) => {
    if (mode === "static") {
      textProgress.set(1);
      pictureProgress.set(1);
    } else if (mode === "pinned") {
      // Starts a little drawn, so a new outcome never opens on an empty
      // picture, and is done at 80%, so there is time to read it.
      const own = position.get() - index;
      // The first one starts while the stage is still sliding in.
      const target =
        index === 0 ? clamp(0.3 + own * 0.9) : own < 0 ? 0 : clamp(0.12 + own * 1.1);
      follow(textProgress, clamp(target * 1.8), delta);
      follow(pictureProgress, target, delta);
    } else {
      follow(textProgress, entered(text), delta);
      follow(pictureProgress, entered(picture), delta);
    }
  });

  return (
    <li
      data-place={index === active ? "current" : index < active ? "previous" : "next"}
      className={cn(
        "relative grid gap-x-16 gap-y-10 border-t border-slate-200 py-12 before:absolute before:-top-px before:left-0 before:h-0.5 before:w-24 before:bg-[image:var(--gradient)] md:py-16 lg:grid-cols-[5fr_7fr]",
        styles.item,
      )}
    >
      <ScrollProgress.Provider value={textProgress}>
        <div ref={text}>
          <h3 className="text-3xl font-medium leading-tight text-dcg-ink">
            <Words from={0} to={0.35}>
              {outcome.title}
            </Words>
          </h3>
          <p className="mt-4 max-w-md text-lg text-dcg-slate">
            <Words from={0.25} to={1}>
              {outcome.description}
            </Words>
          </p>
        </div>
      </ScrollProgress.Provider>
      <ScrollProgress.Provider value={pictureProgress}>
        <div ref={picture} className="min-w-0">
          {Visual ? <Visual /> : null}
        </div>
      </ScrollProgress.Provider>
    </li>
  );
}

/**
 * On large screens the heading and one outcome at a time stay in place while
 * scrolling draws the illustration and lights up its text. On small screens
 * the outcomes are rows that draw themselves as they come in.
 */
export default function Outcomes({ slug, outcomes }: { slug: string; outcomes: Outcome[] }) {
  const visuals = outcomeVisuals[slug] ?? [];
  const mode = useMode();
  const [active, setActive] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  /** 0 to 1 for the first outcome, 1 to 2 for the second, and so on. */
  const position = useMotionValue(-1);

  useAnimationFrame(() => {
    if (mode !== "pinned" || !track.current || !stage.current) return;
    const { top, height } = track.current.getBoundingClientRect();
    const stageHeight = stage.current.offsetHeight;
    const pinnedAt = (window.innerHeight - stageHeight) / 2;
    const next = ((pinnedAt - top) / (height - stageHeight)) * outcomes.length;
    if (next === position.get()) return;
    position.set(next);
    setActive(Math.min(outcomes.length - 1, Math.max(0, Math.floor(next))));
  });

  return (
    <section className={cn("dcg-section py-16 md:py-24", styles.section)}>
      <div ref={track} className={styles.track}>
        <div ref={stage} className={styles.stage}>
          <h2 className="text-3xl font-medium leading-tight text-dcg-ink md:text-4xl">
            Outcome targets
          </h2>
          <p className="mt-2 text-lg text-dcg-slate">
            The value we design for from day one, paired with measurement that
            proves it.
          </p>
          <ol className={cn("mt-12", styles.list)}>
            {outcomes.map((outcome, index) => (
              <OutcomeItem
                key={outcome.title}
                outcome={outcome}
                Visual={visuals[index]}
                index={index}
                active={active}
                position={position}
                mode={mode}
              />
            ))}
            <li
              aria-hidden
              className={cn("absolute left-0 top-1/2 -translate-y-1/2 flex-col gap-2", styles.rail)}
            >
              {outcomes.map((outcome, index) => (
                <RailSegment
                  key={outcome.title}
                  index={index}
                  count={outcomes.length}
                  position={position}
                />
              ))}
            </li>
          </ol>
        </div>
      </div>
      <p className="text-sm text-dcg-slate">Illustrations use example data.</p>
    </section>
  );
}
