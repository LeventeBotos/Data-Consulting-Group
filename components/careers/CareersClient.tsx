"use client";

import { useMemo, useState } from "react";
import SubpageHero from "@/components/SubpageHero";
import ApplyDialog from "@/components/careers/ApplyDialog";
import RoleCard from "@/components/careers/RoleCard";
import { EvervaultCardWhite } from "@/components/ui/evervault-card-white";
import { categoryMeta as roleCategoryMeta, JOB_CATEGORIES as roleCategories } from "@/lib/jobs/types";
import type { JobCategory as RoleCategory, PublicJob } from "@/lib/jobs/types";
import { collect } from "@/lib/collect";

export default function CareersClient({
  jobs,
  initialApplyId,
}: {
  jobs: PublicJob[];
  initialApplyId?: string;
}) {
  const roles = jobs;
  const roleCountByCategory = useMemo(
    () =>
      roles.reduce<Record<RoleCategory, number>>(
        (acc, role) => {
          acc[role.category] += 1;
          return acc;
        },
        { ai: 0, cloud: 0, data: 0 },
      ),
    [roles],
  );
  const [activeCategory, setActiveCategory] = useState<RoleCategory | null>(
    null,
  );
  const [isApplyOpen, setIsApplyOpen] = useState(
    Boolean(initialApplyId && jobs.some((job) => job.id === initialApplyId)),
  );
  const [selectedRole, setSelectedRole] = useState<string>(
    initialApplyId && jobs.some((job) => job.id === initialApplyId)
      ? initialApplyId
      : (roles[0]?.id ?? ""),
  );

  const filteredRoles = useMemo(
    () =>
      activeCategory
        ? roles.filter((role) => role.category === activeCategory)
        : [],
    [activeCategory, roles],
  );

  const openApplyPopup = (jobId: string) => {
    setSelectedRole(jobId);
    collect("apply_open", { job: jobId });
    setIsApplyOpen(true);
  };

  return (
    <div className="flex flex-col bg-white">
      <SubpageHero
        context="Careers"
        title="Build the AI-first future with DCG"
        description="We are a consulting team focused on AI, ML, cloud solutions, and data platforms. Join us if you want to ship meaningful work, mentor clients, and shape how enterprises use data and AI every day."
        actions={[
          {
            label: "Email your resume",
            href: "mailto:info@dataconsulting-group.com?subject=Careers%20at%20DCG",
            variant: "primary",
          },
        ]}
      />

      <section className="dcg-section space-y-6 py-12 md:py-16">
        <div className="max-w-3xl space-y-3">
          <h2 className="text-3xl md:text-4xl leading-tight font-medium text-dcg-ink">
            Open roles
          </h2>
          <p className="text-dcg-slate">
            Start by choosing AI, Cloud, or Data. Then review the open roles in
            that track.
          </p>
        </div>

        <div className="space-y-4">
          {!activeCategory ? (
            <div className="mx-auto flex w-full max-w-4xl self-center">
              <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-3">
                {roleCategories.map((category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setActiveCategory(category)}
                    aria-label={`Show ${roleCategoryMeta[category].label} roles`}
                    className="relative h-[24rem] w-full rounded-md border border-slate-200 bg-white shadow-sm transition hover:shadow-lg sm:h-[28rem] md:h-[32rem]"
                  >
                    <EvervaultCardWhite
                      text={roleCategoryMeta[category].label}
                      className="h-full w-full rounded-3xl"
                    />
                    <div className="absolute bottom-4 w-full text-dcg-slate">
                      <p className="text-base mx-auto px-1 font-medium">
                        {roleCountByCategory[category]} open role
                        {roleCountByCategory[category] !== 1 ? "s" : ""}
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
                      {roleCategoryMeta[activeCategory].label}
                    </span>
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveCategory(null)}
                    aria-label="Change role category"
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-dcg-slate transition hover:border-dcg-blue hover:text-dcg-blue"
                  >
                    Change category
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between px-1">
                <p className="text-base text-dcg-slate">
                  Showing{" "}
                  <span className="font-medium text-dcg-ink">
                    {filteredRoles.length}
                  </span>{" "}
                  of {roleCountByCategory[activeCategory]}{" "}
                  {roleCategoryMeta[activeCategory].label} roles
                </p>
              </div>

              {filteredRoles.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {filteredRoles.map((role) => (
                    <RoleCard
                      key={role.id}
                      role={role}
                      onApply={openApplyPopup}
                      detailsHref={`/careers/${role.id}`}
                    />
                  ))}
                </div>
              ) : (
                <div className="rounded-lg border border-dashed bg-white p-8 text-center">
                  <p className="text-base text-dcg-slate">
                    No open roles found in this category right now.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      <ApplyDialog
        job={roles.find((role) => role.id === selectedRole)}
        open={isApplyOpen}
        onOpenChange={setIsApplyOpen}
      />
    </div>
  );
}
