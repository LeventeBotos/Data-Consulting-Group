"use client";

import SubpageHero from "@/components/SubpageHero";
import ContactCtaSection from "@/components/ContactCtaSection";
import { Tabs } from "@/components/ui/tabs";

const articles = [
  {
    title: "Agentic Enterprise",
    content:
      "Companies are moving away from isolated AI tools to embedded agents that observe, learn, and act across systems. The shift is more architectural than algorithmic: it rewrites how business decisions are made and reduces friction across workflows.",
    highlights: [
      "At-scale workflows reimagined with AI agents at the core, not pilots",
      "Human oversight balanced with agent autonomy for safe acceleration",
      "Early movers deliver outsized returns by redesigning decisions",
    ],
  },
  {
    title: "AI at Work: Momentum Builds, But Gaps Remain",
    content:
      "72% of employees use AI regularly, yet frontline adoption stalls at 51%. Only 36% are satisfied with training; five hours of instruction, in-person sessions, and coaching lead to better outcomes. The Global South leads adoption (India 92% vs. Japan 51%).",
    highlights: [
      "41% of employees fear job loss, so invest in people",
      "From adoption to value: redesign end-to-end processes with agents",
      "AI agents seen as critical, yet only 13% are integrated today",
    ],
  },
  {
    title: "Digital, Technology & Data",
    content:
      "Outside-in insights plus deep sector expertise to solve complex strategic issues. AI is redefining how organizations connect with buyers. Pair human judgment with AI-driven precision to make sales faster, more relevant, and more consistent.",
    highlights: [
      "B2B sales shifting from intuition to systematic, data-driven models",
      "Rapidly turn ideas into action with speed and certainty",
      "Outcome-focused programs with measurable, sustainable results",
    ],
  },
  {
    title: "AI Future-Built Readiness",
    content:
      "Only 5% of firms are AI future-built; 35% are scaling. Future-built leaders achieve 5x revenue increases and 3x cost reductions, reinvesting gains into new capabilities, tools, and innovations.",
    highlights: [
      "AI-future-built firms widen the value gap as they reinvest",
      "Scaling requires reinvestment into tooling, people, and training",
      "Agentic interfaces accelerate value realization across teams",
    ],
  },
];

const salesAgents = [
  "Orchestration Agents: break down growth goals and coordinate execution.",
  "Lead Generation Agents: consolidate signals, score leads, and time outreach.",
  "Deal Conversion & Pricing Agents: craft proposals, price deals, coordinate finance and legal.",
  "Qualification Agents: engage the right buyers with real-time value propositions.",
  "Customer Success Agents: drive adoption, mitigate churn risks, and spark expansion.",
];

export default function InsightsPage() {
  const insightTabs = articles.map((article, index) => ({
    title: article.title,
    value: `insight-${index}`,
    content: (
      <div className="rounded-3xl border border-dcg-lightBlue/20 bg-white p-6 shadow-xl">
        <h2 className="text-xl font-medium text-dcg-ink">
          {article.title}
        </h2>
        <p className="text-base mt-3 text-dcg-slate">{article.content}</p>
        <div className="mt-5 grid gap-3 md:grid-cols-3">
          {article.highlights.map((item) => (
            <div
              key={item}
              className="rounded-2xl border border-dcg-lightBlue/10 bg-dcg-sand/70 p-4 text-base text-dcg-slate"
            >
              {item}
            </div>
          ))}
        </div>
      </div>
    ),
  }));

  return (
    <div className="flex flex-col min-h-screen">
      <SubpageHero
        context="Insights"
        title="Digital, Technology & Data, Agentic Enterprise, and AI at Work"
        description="Thought-leadership and playbooks on AI-first growth, agentic architectures, and the training needed to make adoption stick."
        actions={[
          {
            label: "Talk to our team",
            href: "/contact",
            variant: "primary",
          },
          {
            label: "Explore services",
            href: "/services",
            variant: "secondary",
          },
        ]}
      />

      <section className="dcg-section py-16 md:py-20 space-y-10">
        <div className="max-w-3xl space-y-3">
          <h2 className="text-3xl md:text-4xl leading-tight font-medium text-dcg-ink">
            Browse the latest thinking
          </h2>
          <p className="text-dcg-slate">
            Each insight connects strategy, operating model, and execution with
            the data and AI details that matter.
          </p>
        </div>

        <div className="relative min-h-[420px]">
          <Tabs
            tabs={insightTabs}
            containerClassName="gap-2 flex-wrap"
            tabClassName="border border-dcg-lightBlue/20 bg-white/80 px-4 py-2 text-sm font-medium text-dcg-ink"
            activeTabClassName="bg-dcg-lightBlue/15 border-dcg-lightBlue/40"
            contentClassName="mt-10"
          />
        </div>

        <div className="dcg-card-muted">
          <h2 className="text-xl font-medium text-dcg-ink">
            Humans and AI working together in B2B
          </h2>
          <p className="text-base mt-2 text-dcg-slate">
            Specialized AI agents connect across the sales technology stack to
            coordinate workflows, identify leads, and drive adoption. By
            balancing autonomy with human oversight, companies can achieve
            greater growth and efficiency while keeping relationships at the
            center.
          </p>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {salesAgents.map((agent) => (
              <div
                key={agent}
                className="flex items-start gap-2 rounded-2xl bg-white p-4 shadow-sm"
              >
                <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-dcg-lightGreen" />
                <p className="text-base text-dcg-slate">{agent}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="dcg-card space-y-4">
          <h2 className="text-xl font-medium text-dcg-ink">
            DCG AI Platform (Personalization AI)
          </h2>
          <p className="text-base text-dcg-slate">
            Intelligent, automated, and personalized journeys for every
            interaction. Conversational analytics drives engagement and loyalty
            with AI-powered conversations, while Smart Banking AI surfaces a
            consolidated view of key insights and actions. DCG 360
            AI-powered (Salesforce) accelerates CRM advancement by automating
            diagnostics, building actionable recommendations, and strengthening
            data foundations.
          </p>
          <div className="grid gap-3 md:grid-cols-2 text-base text-dcg-slate">
            <div className="rounded-2xl bg-dcg-sand p-4">
              <p className="font-medium text-dcg-ink">Questions we answer</p>
              <ul className="mt-2 space-y-2">
                {[
                  "How do you reach and engage the right customers?",
                  "How do you convert, support, and grow your customers?",
                  "How do you lay the path for an AI-first future?",
                ].map((item) => (
                  <li key={item} className="flex gap-2">
                    <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-dcg-lightGreen" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl bg-dcg-sand p-4">
              <p className="font-medium text-dcg-ink">Data & Engineering Services</p>
              <ul className="mt-2 space-y-2">
                {[
                  "Data and Analytics",
                  "Artificial Intelligence & Generative AI",
                  "Cloud Computing",
                  "Cyber Security & Digital Risk",
                  "Robotics & Advanced Automation",
                  "MLOps & DevOps",
                  "IoT and Digital Twin",
                  "Energy Transformation",
                  "Research & Development",
                ].map((item) => (
                  <li key={item} className="flex gap-2">
                    <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-dcg-lightBlue" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
      <ContactCtaSection
        title="Want to turn these insights into execution?"
        description="We can translate these patterns into a practical roadmap tailored to your teams, stack, and delivery goals."
        primaryLabel="Talk to our team"
        primaryHref="/contact"
        secondaryLabel="Explore services"
        secondaryHref="/services"
      />
    </div>
  );
}
