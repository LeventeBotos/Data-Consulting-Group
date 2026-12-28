"use client";

import type React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { track } from "@/lib/analytics";
import { DottedGlowBackground } from "@/components/ui/dotted-glow-background";

type HeroAction = {
  label: string;
  href: string;
  variant?: "primary" | "secondary";
  size?: "default" | "lg" | "sm";
};

type SubpageHeroProps = {
  /** Page name used in click tracking; not shown on the page. */
  context: string;
  title: string | React.ReactNode;
  description: string;
  actions?: HeroAction[];
  align?: "left" | "center";
  className?: string;
  topSlot?: React.ReactNode;
  aside?: React.ReactNode;
  nobottom?: boolean;
};

const SubpageHero = ({
  context,
  title,
  description,
  actions = [],
  align = "left",
  className,
  topSlot,
  aside,
  nobottom = false,
}: SubpageHeroProps) => {
  const isCentered = align === "center";

  return (
    <section
      className={cn(
        `relative bg-black overflow-hidden ${
          nobottom ? "border-b-0" : "border-b border-white/10"
        } flex items-center pb-14 pt-28 md:pb-16 md:pt-32`,
        // One height per screen size, set by the longest hero copy. It is a
        // min-height so text can never be cut off on very narrow screens.
        "min-h-[640px] max-[389px]:min-h-[688px] sm:min-h-[480px] md:min-h-[520px]",
        className,
      )}
    >
      {/* Dotted pattern */}
      <DottedGlowBackground
        className={cn(
          "pointer-events-none absolute inset-0 z-[3]",
          // Without a bottom edge the hero runs into the page, so the dots fade out.
          nobottom
            ? "[mask-image:linear-gradient(to_bottom,black_25%,transparent_95%)]"
            : "mask-radial-to-90% mask-radial-at-center",
        )}
        opacity={0.26}
        gap={12}
        radius={1.6}
        colorLightVar="--color-neutral-500"
        glowColorLightVar="--color-neutral-600"
        colorDarkVar="--color-neutral-500"
        glowColorDarkVar="--color-neutral-500"
        backgroundOpacity={0}
        speedMin={0.25}
        speedMax={1.4}
        speedScale={1}
      />

      {/* Content */}
      <div className="relative z-[3] dcg-section w-full">
        <div
          className={cn(
            "grid gap-10 lg:gap-12",
            aside ? "lg:grid-cols-[1.1fr_0.9fr]" : "",
            isCentered ? "text-center" : "text-left",
          )}
        >
          <div
            className={cn(
              "space-y-6",
              isCentered ? "mx-auto max-w-3xl" : "max-w-3xl",
            )}
          >
            {topSlot ? <div className="text-sm">{topSlot}</div> : null}


            <h1 className="text-4xl md:text-5xl leading-tight font-medium text-white">
              {title}
            </h1>

            <p className="text-lg text-white/70">{description}</p>

            {actions.length ? (
              <div
                className={cn(
                  "flex flex-wrap gap-3 text-white",
                  isCentered ? "justify-center" : "justify-start",
                )}
              >
                {actions.map((action) => (
                  <Button
                    key={action.label}
                    asChild
                    variant={
                      action.variant === "secondary"
                        ? "secondaryOnDark"
                        : "primaryOnDark"
                    }
                    size={action.size ?? "lg"}
                  >
                    <Link
                      href={action.href}
                      onClick={() =>
                        track("cta_click", {
                          label: action.label,
                          href: action.href,
                          location: "subpage_hero",
                          context,
                        })
                      }
                    >
                      {action.label}
                    </Link>
                  </Button>
                ))}
              </div>
            ) : null}
          </div>

          {aside ? (
            <div className="flex items-start justify-center lg:justify-end">
              {aside}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
};

export default SubpageHero;
