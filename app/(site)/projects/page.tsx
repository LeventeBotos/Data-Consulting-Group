import SubpageHero from "@/components/SubpageHero";
import ContactCtaSection from "@/components/ContactCtaSection";
import Scene from "@/components/projects/Scene";
import { cn } from "@/lib/utils";

type Project = {
  id: string;
  sector: string;
  title: string;
  summary: string;
  problem: string;
  work: string;
  result: string;
  metrics: { label: string; value: string }[];
};

const retail: Project = {
  id: "retail-ai",
  sector: "Consumer Retail",
  title: "Demand forecasting and dynamic pricing",
  summary: "Prices for fresh goods follow demand and shelf life, so less is wasted.",
  problem:
    "Store teams planned short-life products from scattered spreadsheets and late reports, while demand kept changing.",
  work:
    "Models forecast demand for each store using local events and demographics, then lower prices as products near expiry. Planners and buyers see it all in one dashboard.",
  result:
    "Less fresh stock is wasted, markdowns are better timed, and teams are more confident when they plan imports and replenishment.",
  metrics: [
    { label: "Pilot duration", value: "10 weeks" },
    { label: "Planning cadence", value: "Daily" },
    { label: "Decision latency", value: "< 4 hrs" },
  ],
};

const graph: Project = {
  id: "knowledge-graph-digital-twins",
  sector: "Industrial Operations",
  title: "Knowledge graphs and digital twins",
  summary:
    "Assets, events and maintenance records in one model, so incidents take less time to investigate.",
  problem:
    "Operational knowledge was spread across separate systems. Finding the root cause of a fault was slow, and maintenance predictions were hard to trust.",
  work:
    "We modeled the key assets and how they depend on each other, then connected telemetry and maintenance records in a knowledge graph. Digital twin views show it to the operations team.",
  result:
    "Complex incidents take less time to investigate. The same graph also gives AI tools the context they need.",
  metrics: [
    { label: "Entities modeled", value: "10M+" },
    { label: "Relations mapped", value: "50M+" },
    { label: "Query response", value: "< 100 ms" },
  ],
};

const cloud: Project = {
  id: "cloud-data-platform",
  sector: "Enterprise Platform",
  title: "Cloud data platform",
  summary: "One secure platform for analytics and AI, in place of legacy systems.",
  problem:
    "Data arrived late, access rules differed between systems, and engineers and analysts struggled to work together.",
  work:
    "We built a cloud lakehouse with real-time ingestion and role-based access. Quality checks, lineage and cost controls are part of the platform.",
  result:
    "Product and analytics teams can test ideas sooner, and dashboards and AI products use the same governed data.",
  metrics: [
    { label: "Core domains migrated", value: "18" },
    { label: "Pipeline reliability", value: "99.9%" },
    { label: "Release cycle", value: "2x faster" },
  ],
};

const factory: Project = {
  id: "smart-manufacturing",
  sector: "Manufacturing",
  title: "Predictive maintenance",
  summary: "Machine data shows which line needs attention before it stops.",
  problem:
    "Lines stopped without warning and quality varied. Maintenance, process and quality data sat in different systems.",
  work:
    "We joined sensor and production data, then trained models for failure risk and yield. Operators get guidance on when to service a machine and how to tune it.",
  result:
    "Critical lines have fewer unplanned stops, and engineers plan maintenance from data. Scrap is visible for every shift.",
  metrics: [
    { label: "Downtime reduction", value: "22%" },
    { label: "First-pass yield gain", value: "+8.5%" },
    { label: "Lines covered", value: "12" },
  ],
};

type PartProps = { project: Project; dark?: boolean; className?: string };

function Intro({ project, dark, className }: PartProps) {
  const body = dark ? "text-white/70" : "text-dcg-slate";
  return (
    <header className={className}>
      <p className={cn("text-base", body)}>{project.sector}</p>
      <h2
        className={cn(
          "mt-4 text-balance text-4xl font-medium leading-tight md:text-6xl md:leading-none",
          dark ? "text-white" : "text-dcg-ink",
        )}
      >
        {project.title}
      </h2>
      <p className={cn("mt-6 max-w-xl text-lg", body)}>{project.summary}</p>
    </header>
  );
}

/** The three parts of a project. The class name decides how they are arranged. */
function Story({
  project,
  dark,
  className,
  partClassName,
}: PartProps & { partClassName?: string }) {
  const parts = [
    { title: "The problem", text: project.problem },
    { title: "What we built", text: project.work },
    { title: "What changed", text: project.result },
  ];
  return (
    <div className={className}>
      {parts.map((part) => (
        <section key={part.title} className={partClassName}>
          <h3
            className={cn(
              "text-xl font-medium",
              dark ? "text-white" : "text-dcg-ink",
            )}
          >
            {part.title}
          </h3>
          <p
            className={cn(
              "mt-4 max-w-xl text-lg",
              dark ? "text-white/70" : "text-dcg-slate",
            )}
          >
            {part.text}
          </p>
        </section>
      ))}
    </div>
  );
}

function Metrics({ project, dark, className }: PartProps) {
  return (
    <dl className={cn("grid grid-cols-3 gap-4 md:gap-16", className)}>
      {project.metrics.map((metric) => (
        <div key={metric.label} className="flex flex-col-reverse justify-end">
          <dt
            className={cn(
              "mt-2 text-sm md:text-base",
              dark ? "text-white/70" : "text-dcg-slate",
            )}
          >
            {metric.label}
          </dt>
          <dd
            className={cn(
              "whitespace-nowrap text-xl font-medium tabular-nums sm:text-4xl lg:text-5xl",
              dark ? "text-white" : "text-dcg-ink",
            )}
          >
            {metric.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** White. Title and text come first, then the diagram. */
function CloudSection() {
  return (
    <article id={cloud.id} className="bg-white py-24 md:py-44">
      <div className="dcg-section space-y-20 md:space-y-32">
        <div className="grid gap-16 lg:grid-cols-2 lg:gap-24">
          <Intro project={cloud} />
          <Story project={cloud} className="space-y-14 lg:space-y-16" />
        </div>
        <Scene visual="platform" height="h-[26rem] md:h-[30rem]" />
        <Metrics project={cloud} />
      </div>
    </article>
  );
}

/** Black. The seven-day chart takes the full width of the page. */
function RetailSection() {
  return (
    <article id={retail.id} className="bg-black py-24 md:py-44">
      <div className="dcg-section space-y-20 md:space-y-32">
        <Intro project={retail} dark className="max-w-4xl" />
        <Scene visual="retail" dark height="h-[26rem] md:h-[34rem]" />
        <Story
          project={retail}
          dark
          className="grid gap-14 lg:grid-cols-3 lg:gap-16"
        />
        <Metrics project={retail} dark />
      </div>
    </article>
  );
}

/** White. The graph stays in view while the text scrolls past it. */
function GraphSection() {
  return (
    <article id={graph.id} className="bg-white py-24 md:py-44">
      <div className="dcg-section space-y-20 md:space-y-32">
        <Intro project={graph} className="max-w-4xl" />
        <div className="grid gap-20 lg:grid-cols-[2fr_3fr] lg:gap-24">
          <div className="lg:order-last">
            <div className="lg:sticky lg:top-28">
              <Scene visual="graph" height="h-[26rem] lg:h-[30rem]" />
            </div>
          </div>
          <Story
            project={graph}
            className="space-y-14 lg:space-y-32 lg:py-16"
          />
        </div>
        <Metrics project={graph} />
      </div>
    </article>
  );
}

/** Black. The signals run to the window edge, followed by the main result. */
function FactorySection() {
  const [main, ...others] = factory.metrics;
  return (
    <article id={factory.id} className="bg-black py-24 md:py-44">
      <div className="dcg-section">
        <Intro project={factory} dark className="max-w-4xl" />
      </div>
      <div className="mt-20 md:mt-32">
        <Scene visual="lines" dark bleed height="h-96 md:h-[32rem]" />
      </div>
      <div className="dcg-section mt-20 space-y-20 md:mt-32 md:space-y-32">
        <div className="grid gap-14 lg:grid-cols-[3fr_2fr] lg:items-end lg:gap-24">
          <dl>
            <div className="flex flex-col-reverse">
              <dt className="mt-4 text-lg text-white/70">{main.label}</dt>
              <dd className="text-[8rem] font-medium leading-none tracking-tight text-white md:text-[15rem]">
                {main.value}
              </dd>
            </div>
          </dl>
          <Metrics
            project={{ ...factory, metrics: others }}
            dark
            className="grid-cols-2"
          />
        </div>
        <Story
          project={factory}
          dark
          className="space-y-14 lg:space-y-20"
          partClassName="lg:grid lg:grid-cols-[3fr_2fr] lg:gap-24 lg:[&>p]:mt-0"
        />
      </div>
    </article>
  );
}

export default function ProjectsPage() {
  return (
    <div className="min-h-screen bg-white">
      <SubpageHero
        context="Solutions & Projects"
        title="Four projects, from first pilot to daily operations"
        description="What we built in cloud, retail, industry and manufacturing."
        actions={[
          {
            label: "Start a project",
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

      <CloudSection />
      <RetailSection />
      <GraphSection />
      <FactorySection />

      <ContactCtaSection
        title="Planning a transformation program?"
        description="We build practical, production-ready data and AI programs with clear milestones and operating ownership."
        primaryLabel="Talk to our team"
        primaryHref="/contact"
        secondaryLabel="Explore services"
        secondaryHref="/services"
        className="border-t-0 pt-16 md:pt-20"
      />
    </div>
  );
}
