import type { Metadata } from "next";
import Link from "next/link";
import { platformCards } from "@/lib/platforms";
import { Button } from "@/components/ui/button";
import SubpageHero from "@/components/SubpageHero";
import ContactCtaSection from "@/components/ContactCtaSection";
import { BentoGrid, BentoGridItem } from "@/components/ui/bento-grid";

export const metadata: Metadata = {
  title: "Solutions",
  description:
    "Explore DCG’s productized AI platforms and accelerators designed to deliver value fast.",
  alternates: { canonical: "/solutions" },
  openGraph: {
    title: "Solutions | Data Consulting Group",
    description:
      "Explore DCG’s productized AI platforms and accelerators designed to deliver value fast.",
    url: "/solutions",
  },
  twitter: {
    card: "summary",
    title: "Solutions | Data Consulting Group",
    description:
      "Explore DCG’s productized AI platforms and accelerators designed to deliver value fast.",
  },
};

export default function SolutionsIndexPage() {
  return (
    <div className="min-h-screen bg-white">
      <SubpageHero
        context="DCG AI Platform"
        title="Productized AI capabilities, tuned for your industry"
        description="Choose a platform to see the accelerators, launch patterns, and operating model we bring to co-deliver value fast."
        actions={[
          {
            label: "Talk to our team",
            href: "/contact",
            variant: "primary",
          },
          {
            label: "View services",
            href: "/services",
            variant: "secondary",
          },
        ]}
      />

      <section className="dcg-section pb-16">
        <BentoGrid className="mx-0 grid-cols-1 md:auto-rows-[minmax(16rem,auto)] md:grid-cols-2 lg:grid-cols-4">
          {platformCards.map((card, index) => (
            <BentoGridItem
              key={card.href}
              className={`overflow-hidden border border-dcg-lightBlue/20 bg-white/95 shadow-lg ${
                index === 0 ? "md:col-span-2" : ""
              }`}
              title={<span className="text-dcg-ink">{card.title}</span>}
              description={
                <div className="space-y-3">
                  <p className="text-base text-dcg-slate">{card.body}</p>
                  <Button asChild variant="secondary" size="sm">
                    <Link href={card.href}>Explore</Link>
                  </Button>
                </div>
              }
              header={
                <div
                  className="h-3 shrink-0 rounded-full"
                  style={{
                    background: `rgba(${card.colors[0].join(",")},0.25)`,
                  }}
                />
              }
            />
          ))}
        </BentoGrid>
      </section>
      <ContactCtaSection
        title="Ready to activate one of these platforms?"
        description="We’ll scope the first release with clear success metrics and an operating model your teams can own."
        primaryLabel="Talk to our team"
        primaryHref="/contact"
        secondaryLabel="View services"
        secondaryHref="/services"
      />
    </div>
  );
}
