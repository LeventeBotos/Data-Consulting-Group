import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { hexToRgb, platformBySlug, platforms } from "@/lib/platforms";
import { Vortex } from "@/components/ui/vortex";
import { Button } from "@/components/ui/button";
import ContactCtaSection from "@/components/ContactCtaSection";
import GradientButton from "@/components/solutions/GradientButton";
import Outcomes from "@/components/solutions/Outcomes";
import { ScrollText } from "@/components/solutions/scroll";
import { solutionTheme } from "@/components/solutions/theme";

type PageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export const dynamicParams = true;

export function generateStaticParams() {
  const legacy = Object.keys(legacyRedirects).map((slug) => ({ slug }));
  const primary = platforms.map((platform) => ({ slug: platform.slug }));
  return [...primary, ...legacy];
}

const legacyRedirects: Record<string, string> = {
  "dcg-ai-platform": "personalization-ai",
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const targetSlug = legacyRedirects[slug] ?? slug;
  const platform = platformBySlug[targetSlug];

  if (!platform) {
    return {
      title: "Solution not found",
      robots: { index: false, follow: false },
    };
  }

  const canonical = `/solutions/${targetSlug}`;

  return {
    title: `${platform.title} | DCG AI Platform`,
    description: platform.hero.description || platform.cardBody,
    alternates: { canonical },
    openGraph: {
      title: `${platform.title} | DCG AI Platform`,
      description: platform.hero.description || platform.cardBody,
      url: canonical,
    },
    twitter: {
      card: "summary",
      title: `${platform.title} | DCG AI Platform`,
      description: platform.hero.description || platform.cardBody,
    },
  };
}

const rgbToHue = ([r, g, b]: [number, number, number]) => {
  const nr = r / 255;
  const ng = g / 255;
  const nb = b / 255;
  const max = Math.max(nr, ng, nb);
  const min = Math.min(nr, ng, nb);
  const delta = max - min;

  if (delta === 0) return 0;

  let hue =
    max === nr
      ? (ng - nb) / delta
      : max === ng
        ? 2 + (nb - nr) / delta
        : 4 + (nr - ng) / delta;

  hue *= 60;
  if (hue < 0) hue += 360;
  return hue;
};

const hueRange = (
  start: [number, number, number],
  end: [number, number, number],
) => {
  const h1 = rgbToHue(start);
  const h2 = rgbToHue(end);
  const diffClockwise = (h2 - h1 + 360) % 360;
  const diffCounter = 360 - diffClockwise;

  if (diffClockwise <= diffCounter) {
    return { baseHue: h1, rangeHue: diffClockwise };
  }

  return { baseHue: h2, rangeHue: diffCounter };
};

export default async function PlatformPage({ params }: PageProps) {
  const { slug } = await params;
  const targetSlug = legacyRedirects[slug] ?? slug;
  const platform = platformBySlug[targetSlug];

  if (!platform) {
    notFound();
  }

  if (targetSlug !== slug) {
    redirect(`/solutions/${targetSlug}`);
  }

  const startColor = hexToRgb(platform.gradient.start);
  const endColor = hexToRgb(platform.gradient.end);
  const theme = solutionTheme(platform.gradient);
  const { baseHue: heroHue, rangeHue: heroHueRange } = hueRange(
    startColor,
    endColor,
  );

  return (
    <div className="flex min-h-screen flex-col" style={theme}>
      <section className="relative overflow-hidden">
        <Vortex
          backgroundColor="#ffffff"
          containerClassName="bg-white"
          baseHue={heroHue}
          rangeHue={heroHueRange}
          baseRadius={2}
          rangeY={150}
          className="flex items-center flex-col justify-center px-2 md:px-10  py-4 w-full h-full"
        >
          {/* <div className="absolute inset-0 bg-white/70" /> */}
          <div className="relative dcg-section py-16 md:py-24 space-y-10">
            <div className="flex flex-col gap-8 lg:grid lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
              <div className="space-y-12 text-dcg-ink">
                <div className="space-y-4">
                  <h1 className="text-4xl md:text-5xl leading-tight font-medium">
                    {platform.hero.headline}
                  </h1>
                  <p className="text-lg text-dcg-slate max-w-3xl">
                    {platform.hero.description}
                  </p>
                </div>

                <div className="flex w-full flex-col md:flex-row gap-2 md:gap-4 justify-center lg:justify-start">
                  <GradientButton href="/contact">Book a working session</GradientButton>
                  <Button
                    asChild
                    variant="secondary"
                    size="lg"
                  >
                    <Link href="/projects">See how we deliver</Link>
                  </Button>
                </div>

                {/* <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {platform.stats.map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-2xl border bg-white p-4 shadow-sm"
                      style={accent}
                    >
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-dcg-slate">
                        {stat.label}
                      </p>
                      <p className="text-2xl font-semibold text-dcg-ink">
                        {stat.value}
                      </p>
                    </div>
                  ))}
                </div> */}
              </div>

              {/* <div className="grid gap-4">
              <div
                className="rounded-3xl border bg-white/80 p-6 shadow-lg backdrop-blur"
                style={{ borderColor: accentBorderColor }}
              >
                <div
                  className="flex items-center gap-2 text-sm font-semibold"
                  style={{ color: accentTextColor }}
                >
                  <Sparkles className="h-4 w-4" />
                  Why teams choose this platform
                </div>
                <p className="mt-3 text-sm text-dcg-slate">
                  {platform.hero.partnerNote}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {platform.signals.map((signal) => (
                    <span
                      key={signal}
                      className="rounded-full border px-3 py-1 text-xs font-semibold text-dcg-ink"
                      style={{
                        borderColor: withAlpha(endColor, 0.35),
                        background: withAlpha(startColor, 0.1),
                      }}
                    >
                      {signal}
                    </span>
                  ))}
                </div>
              </div>
            </div> */}
            </div>
          </div>
        </Vortex>
      </section>

      <Outcomes slug={platform.slug} outcomes={platform.outcomes} />

      <section className="bg-dcg-sand">
        <div className="dcg-section py-16 md:py-24">
          <div className="grid gap-4 lg:grid-cols-2 lg:items-end lg:gap-16">
            <h2 className="text-3xl md:text-4xl leading-tight font-medium text-dcg-ink">
              What we build and run together
            </h2>
            <p className="max-w-xl text-lg text-dcg-slate">
              Pre-built components plus your stack. We wire in the data,
              guardrails, and human workflows that make AI reliable.
            </p>
          </div>

          <div className="mt-12 border-b border-slate-200">
            {platform.capabilities.map((capability) => (
              <div
                key={capability.title}
                className="relative grid gap-x-16 gap-y-4 border-t border-slate-200 py-8 before:absolute before:-top-px before:left-0 before:h-0.5 before:w-24 before:bg-[image:var(--gradient)] md:py-10 lg:grid-cols-2"
              >
                <h3 className="text-2xl font-medium leading-tight text-dcg-ink">
                  {capability.title}
                </h3>
                <ul className="space-y-3">
                  {capability.points.map((point) => (
                    <li key={point} className="text-lg text-dcg-slate">
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-black text-white">
        <div className="dcg-section grid gap-12 py-16 md:py-24 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className="text-3xl md:text-4xl leading-tight font-medium">
              Launch patterns
            </h2>
            <p className="mt-3 max-w-md text-lg text-white/75">
              Examples we can stand up first to prove value, then scale with
              your teams.
            </p>
            <span
              aria-hidden
              className="mt-8 block h-0.5 w-24 bg-[image:var(--gradient)]"
            />
          </div>
          <ul className="divide-y divide-white/20 border-y border-white/20">
            {platform.launches.map((launch) => (
              <li key={launch} className="py-6 text-xl leading-snug">
                <ScrollText>{launch}</ScrollText>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="dcg-section grid gap-12 py-16 md:py-24 lg:grid-cols-[7fr_4fr] lg:gap-20">
        <div>
          <h2 className="text-3xl md:text-4xl leading-tight font-medium text-dcg-ink">
            Operating model & enablement
          </h2>
          <p className="mt-3 max-w-xl text-lg text-dcg-slate">
            How we keep the platform safe, transparent, and easy for teams to
            extend.
          </p>
          <ul className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {platform.enablers.map((enabler) => {
              const [label, detail] = enabler.split(": ");
              return (
                <li
                  key={enabler}
                  className="border-t border-slate-300 pt-4 text-lg text-dcg-ink"
                >
                  {detail ? (
                    <>
                      <span className="block font-medium">{label}</span>
                      <span className="text-dcg-slate">
                        {detail.charAt(0).toUpperCase() + detail.slice(1)}
                      </span>
                    </>
                  ) : (
                    enabler
                  )}
                </li>
              );
            })}
          </ul>
        </div>

        <div className="relative self-start pt-6 before:absolute before:inset-x-0 before:top-0 before:h-0.5 before:bg-[image:var(--gradient)]">
          <h3 className="text-2xl font-medium leading-tight text-dcg-ink">
            Signals we instrument
          </h3>
          <ul className="mt-6 space-y-4">
            {platform.signals.map((signal) => (
              <li key={signal} className="flex gap-3 text-lg text-dcg-ink">
                <span
                  aria-hidden
                  className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-[image:var(--gradient)]"
                />
                {signal}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <ContactCtaSection
        title="Plan the first six weeks with us"
        description="We co-deliver with your teams, leave behind the runbooks, and stay long enough to make sure the value sticks."
        primaryAction={<GradientButton href="/contact">Schedule a call</GradientButton>}
        secondaryLabel="Explore our services"
        secondaryHref="/services"
      />
    </div>
  );
}
