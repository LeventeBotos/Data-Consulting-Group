"use client";

import { useMemo, useState } from "react";
import { services, type ServiceDetail } from "@/lib/services";
import { platformCards } from "@/lib/platforms";
import SimpleCard from "@/components/SimpleCard";
import SubpageHero from "@/components/SubpageHero";
import ContactCtaSection from "@/components/ContactCtaSection";
import { EvervaultCardWhite } from "@/components/ui/evervault-card-white";

type CategoryKey = "ai" | "cloud" | "data";

const categoryMeta: Record<
  CategoryKey,
  {
    label: string;
    serviceCategory: ServiceDetail["category"];
    description: string;
  }
> = {
  ai: {
    label: "AI",
    serviceCategory: "AI",
    description: "Models, LLMs, and intelligent automation services.",
  },
  cloud: {
    label: "Cloud",
    serviceCategory: "Cloud Operations",
    description:
      "Infrastructure, platform operations, and reliability services.",
  },
  data: {
    label: "Data",
    serviceCategory: "Data",
    description: "Data foundations, governance, and analytics services.",
  },
};

const categoryKeys: CategoryKey[] = ["ai", "cloud", "data"];

const toCategoryKey = (category: ServiceDetail["category"]): CategoryKey => {
  if (category === "AI") {
    return "ai";
  }
  if (category === "Cloud Operations") {
    return "cloud";
  }
  return "data";
};

const canonicalServiceAliases: Record<string, string> = {
  "amazon web services aws": "aws",
  aws: "aws",
  "google cloud platform gcp": "gcp",
  gcp: "gcp",
  "data modelling": "data modeling",
  "large language models and rags": "large language models and rag",
};

const canonicalServiceTitle = (title: string): string => {
  const normalized = title
    .trim()
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[()]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  return canonicalServiceAliases[normalized] ?? normalized;
};

const serviceKey = (service: ServiceDetail): string =>
  `${toCategoryKey(service.category)}:${canonicalServiceTitle(service.title)}`;

const groupedServicesMap = services.reduce<Map<string, ServiceDetail>>(
  (acc, service) => {
    const key = serviceKey(service);
    const existing = acc.get(key);

    if (!existing) {
      acc.set(key, service);
      return acc;
    }

    const uniqueHighlights = Array.from(
      new Set([...existing.highlights, ...service.highlights]),
    );
    const uniqueOutcomes = Array.from(
      new Set([...existing.outcomes, ...service.outcomes]),
    );
    const uniquePillars = Array.from(
      new Map(
        [...existing.pillars, ...service.pillars].map((pillar) => [
          pillar.title.trim().toLowerCase(),
          pillar,
        ]),
      ).values(),
    );

    acc.set(key, {
      ...existing,
      highlights: uniqueHighlights,
      outcomes: uniqueOutcomes,
      pillars: uniquePillars,
    });

    return acc;
  },
  new Map(),
);

const groupedServices = Array.from(groupedServicesMap.values());

const serviceCountsByCategory = groupedServices.reduce<
  Record<CategoryKey, number>
>(
  (acc, service) => {
    acc[toCategoryKey(service.category)] += 1;
    return acc;
  },
  { ai: 0, cloud: 0, data: 0 },
);

export default function ServicesPage() {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<CategoryKey | null>(
    null,
  );

  const filteredServices = useMemo(() => {
    if (!activeCategory) {
      return [];
    }

    const normalizedQuery = query.trim().toLowerCase();
    const serviceCategory = categoryMeta[activeCategory].serviceCategory;

    return groupedServices
      .filter((service) => {
        if (service.category !== serviceCategory) {
          return false;
        }

        const searchable = [
          service.title,
          service.excerpt,
          service.summary,
          service.highlights.join(" "),
          service.outcomes.join(" "),
        ]
          .join(" ")
          .toLowerCase();

        return (
          normalizedQuery.length === 0 || searchable.includes(normalizedQuery)
        );
      })
      .sort((a, b) => a.title.localeCompare(b.title));
  }, [activeCategory, query]);

  return (
    <div className="flex min-h-screen w-full flex-col">
      <SubpageHero
        context="Services"
        title="A clear, outcome-first catalog across data, AI, and cloud"
        description="We design, build, and operate the platforms and products that keep your business intelligent, covering data foundations, AI use cases, and cloud operations with security and cost control."
        actions={[
          { label: "Talk with us", href: "/contact", variant: "primary" },
          {
            label: "View solutions & projects",
            href: "/projects",
            variant: "secondary",
          },
        ]}
      />

      <section className="dcg-section space-y-6 py-12 md:py-16">
        <div className="max-w-3xl space-y-3">
          <h2 className="text-3xl md:text-4xl leading-tight font-medium text-dcg-ink">
            Ready-to-deploy solutions
          </h2>
          <p className="text-dcg-slate">
            Pre-built platforms with the data models, guardrails, and launch
            plays to prove value fast. Pick one to see what&apos;s inside.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {platformCards.map((card) => (
            <SimpleCard
              key={card.title}
              title={card.title}
              description={card.body}
              href={card.href}
            />
          ))}
        </div>
      </section>

      <section className="dcg-section space-y-6 w-full py-12 md:py-16">
        <div className="max-w-3xl space-y-3">
          <h2 className="text-3xl md:text-4xl leading-tight font-medium text-dcg-ink">
            Service directory
          </h2>
          <p className="text-dcg-slate">
            Start by choosing AI, Cloud, or Data. Then search inside that group
            to find the exact service you need.
          </p>
        </div>

        <div className="space-y-4">
          {!activeCategory ? (
            <div className="mx-auto flex w-full max-w-4xl self-center">
              <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-3">
                {categoryKeys.map((category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setActiveCategory(category)}
                    aria-label={`Show ${categoryMeta[category].label} services`}
                    className="relative h-[24rem] w-full rounded-md border border-slate-200 bg-white shadow-sm transition hover:shadow-lg sm:h-[28rem] md:h-[32rem]"
                  >
                    <EvervaultCardWhite
                      text={categoryMeta[category].label}
                      className="h-full rounded-3xl"
                    />
                    <div className="absolute bottom-4 w-full px-4 text-dcg-slate">
                      <p className="text-base mx-auto text-center font-medium">
                        {serviceCountsByCategory[category]} services
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="sticky top-20 z-20 space-y-4 rounded-lg border bg-white p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-base text-dcg-slate">
                    Selected category:{" "}
                    <span className="font-medium text-dcg-ink">
                      {categoryMeta[activeCategory].label}
                    </span>
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveCategory(null);
                      setQuery("");
                    }}
                    aria-label="Change service category"
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-dcg-slate transition hover:border-slate-500 hover:text-dcg-ink"
                  >
                    Change category
                  </button>
                </div>

                <label className="block">
                  <span className="sr-only">Search services</span>
                  <input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder={`Search ${categoryMeta[activeCategory].label} services`}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-dcg-slate shadow-sm outline-none ring-0 transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
                  />
                </label>
              </div>

              <div className="flex items-center justify-between px-1">
                <p className="text-base text-dcg-slate">
                  Showing{" "}
                  <span className="font-medium text-dcg-ink">
                    {filteredServices.length}
                  </span>{" "}
                  of {serviceCountsByCategory[activeCategory]}{" "}
                  {categoryMeta[activeCategory].label} services
                </p>
              </div>

              {filteredServices.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {filteredServices.map((service) => (
                    <SimpleCard
                      key={service.slug}
                      title={service.title}
                      description={service.excerpt}
                      href={`/services/${service.slug}`}
                    />
                  ))}
                </div>
              ) : (
                <div className="rounded-lg border border-dashed bg-white p-8 text-center">
                  <p className="text-base text-dcg-slate">
                    No services match those filters. Try another keyword.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </section>
      <ContactCtaSection
        title="Need help selecting the right service mix?"
        description="We can align your priorities, sequencing, and ownership model so your next phase ships with measurable outcomes."
        primaryLabel="Talk to our team"
        primaryHref="/contact"
        secondaryLabel="View projects"
        secondaryHref="/projects"
      />
    </div>
  );
}
