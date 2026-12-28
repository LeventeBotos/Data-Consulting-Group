"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { PublicJob } from "@/lib/jobs/types";

/** Public job card. Also used as the live preview inside the admin job editor. */
export default function RoleCard({
  role,
  onApply,
  detailsHref,
}: {
  role: Pick<PublicJob, "id" | "title" | "location" | "employmentType" | "responsibilities">;
  onApply?: (jobId: string) => void;
  detailsHref?: string;
}) {
  return (
    <Card className="flex h-full flex-col shadow-none">
      <CardHeader>
        <CardTitle className="text-xl font-medium leading-snug tracking-normal text-dcg-ink">
          <h3>{role.title || "Untitled role"}</h3>
        </CardTitle>
        <CardDescription className="text-dcg-slate">
          {role.location}
          {role.employmentType ? ` · ${role.employmentType}` : ""}
        </CardDescription>
      </CardHeader>

      <CardContent>
        <ul className="list-disc space-y-2 pl-5 text-base text-dcg-slate marker:text-slate-400">
          {role.responsibilities.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </CardContent>

      <CardFooter className="mt-auto gap-2">
        <Button type="button" size="sm" onClick={() => onApply?.(role.id)}>
          Apply
        </Button>
        {detailsHref ? (
          <Button asChild size="sm" variant="secondary">
            <Link href={detailsHref}>View details</Link>
          </Button>
        ) : null}
      </CardFooter>
    </Card>
  );
}
