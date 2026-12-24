"use client";

import {
  BarChart3,
  Bot,
  BrainCircuit,
  Briefcase,
  Database,
  Rocket,
  Shield,
  Target,
} from "lucide-react";

import { GlowingEffect } from "@/components/ui/glowing-effect";

export function WhyDcgBento() {
  return (
    <ul className="grid grid-cols-2 gap-2 sm:gap-4 xl:grid-cols-4">
      {/* Row 1 */}
      {/* Artificial Intelligence */}
      <GridItem
        icon={<BrainCircuit className="h-4 w-4 text-black" />}
        title="Artificial Intelligence"
        description="We embed AI and data at the core of your operating model, not as isolated experiments."
      />

      {/* Generative AI */}
      <GridItem
        icon={<BarChart3 className="h-4 w-4 text-black" />}
        title="Generative AI"
        description="£30M+ in cost savings delivered across 200+ projects through data-driven optimisation and intelligent automation."
      />

      {/* Agentic AI */}
      <GridItem
        icon={<Bot className="h-4 w-4 text-black" />}
        title="Agentic AI"
        description="AI agents that plan, act and coordinate across your systems, with human oversight and clear guardrails at every step."
      />

      {/* Artificial Intelligence Data Platform (AIDP) */}
      <GridItem
        icon={<Rocket className="h-4 w-4 text-black" />}
        title="Artificial Intelligence Data Platform (AIDP)"
        description="Battle-tested teams move rapidly from idea to production, balancing innovation with governance and compliance."
      />

      {/* Row 2 */}
      {/* Data Engineering Platform */}
      <GridItem
        icon={<Database className="h-4 w-4 text-black" />}
        title="Data Engineering Platform"
        description="Reliable batch and streaming pipelines that turn raw data into governed, reusable datasets for analytics and AI."
      />

      {/* Master Data Management (MDM) */}
      <GridItem
        icon={<Shield className="h-4 w-4 text-black" />}
        title="Master Data Management (MDM)"
        description="PCI compliant with bank-level security standards ensuring trust, resilience and adherence to global regulations."
      />

      {/* Unified Asset Model (UAM) */}
      <GridItem
        icon={<Target className="h-4 w-4 text-black" />}
        title="Unified Asset Model (UAM)"
        description="End-to-end design, build and run — with measurable impact on revenue, cost, risk and customer experience."
      />

      {/* Digital Twin (DT) */}
      <GridItem
        icon={<Briefcase className="h-4 w-4 text-black" />}
        title="Digital Twin (DT)"
        description="Hands-on experience across financial services, energy, retail, technology and transport — helping you see around corners."
      />
    </ul>
  );
}

interface GridItemProps {
  icon: React.ReactNode;
  title: string;
  description: React.ReactNode;
}

const GridItem = ({ icon, title, description }: GridItemProps) => {
  return (
    <li className="min-w-0 list-none md:min-h-[14rem]">
      <div className="relative h-full rounded-2xl border p-1 sm:p-2 md:rounded-3xl md:p-3">
        <GlowingEffect
          disabled={false}
          proximity={64}
          spread={40}
          borderWidth={1.5}
          variant="dcg"
        />
        <div className="border-0.75 relative flex h-full flex-col overflow-hidden rounded-xl p-3 sm:p-6 xl:p-5">
          <div className="relative flex flex-1 flex-col gap-4 sm:gap-6">
            <div className="w-fit rounded-lg border border-gray-600 p-2">
              {icon}
            </div>
            <div className="space-y-2 sm:space-y-3">
              <h3 className="-tracking-4 pt-0.5 font-sans text-base/5 sm:text-xl/[1.375rem] font-semibold text-balance text-black md:text-2xl/[1.875rem] xl:text-xl/[1.625rem]">
                {title}
              </h3>
              <p className="font-sans text-sm/[1.125rem] text-black md:text-base/[1.375rem]">
                {description}
              </p>
            </div>
          </div>
        </div>
      </div>
    </li>
  );
};
