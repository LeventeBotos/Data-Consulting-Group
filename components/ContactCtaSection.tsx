import type { ReactNode } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type ContactCtaSectionProps = {
  title: string;
  description: string;
  primaryLabel?: string;
  primaryHref?: string;
  secondaryLabel?: string;
  secondaryHref?: string;
  /** Replaces the standard primary button. */
  primaryAction?: ReactNode;
  className?: string;
};

export default function ContactCtaSection({
  title,
  description,
  primaryLabel = "Talk to our team",
  primaryHref = "/contact",
  secondaryLabel = "Explore services",
  secondaryHref = "/services",
  primaryAction,
  className,
}: ContactCtaSectionProps) {
  return (
    <section
      className={cn(
        "dcg-section border-t border-slate-200 pb-16 pt-10 md:pb-20",
        className,
      )}
    >
      <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
        <div className="space-y-2">
          <h2 className="text-3xl md:text-4xl leading-tight font-medium text-dcg-ink">
            {title}
          </h2>
          <p className="max-w-2xl text-dcg-slate">{description}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          {primaryAction ?? (
            <Button asChild variant="primary" size="lg">
              <Link href={primaryHref}>{primaryLabel}</Link>
            </Button>
          )}
          <Button asChild variant="secondary" size="lg">
            <Link href={secondaryHref}>{secondaryLabel}</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
