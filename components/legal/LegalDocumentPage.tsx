import type { ReactNode } from "react";

type LegalSection = {
  title: string;
  paragraphs?: ReactNode[];
  bullets?: ReactNode[];
};

type LegalDocumentPageProps = {
  title: string;
  description: string;
  lastUpdated: string;
  intro?: ReactNode[];
  sections: LegalSection[];
  pdfHref?: string;
  pdfLabel?: string;
};

export default function LegalDocumentPage({
  title,
  description,
  lastUpdated,
  intro = [],
  sections,
  pdfHref,
  pdfLabel = "Download PDF version",
}: LegalDocumentPageProps) {
  return (
    <div className="min-h-screen bg-slate-50">
      <section className="border-b border-white/10 bg-black pb-10 pt-28 text-white md:pb-14 md:pt-32">
        <div className="dcg-section">
          <div className="mx-auto max-w-4xl space-y-4">
            <h1 className="text-4xl md:text-5xl leading-tight font-medium">
              {title}
            </h1>
            <p className="text-lg text-white/70">
              {description}
            </p>
          </div>
        </div>
      </section>

      <section className="py-10 md:py-14">
        <div className="dcg-section">
          <article className="mx-auto max-w-4xl rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-10">
            <p className="text-sm mb-8 text-dcg-slate">
              Last updated: {lastUpdated}
            </p>

            {intro.map((paragraph, index) => (
              <p
                key={`intro-${index}`}
                className="text-base mb-5 text-dcg-slate"
              >
                {paragraph}
              </p>
            ))}

            <div className="space-y-10">
              {sections.map((section) => (
                <section key={section.title} aria-label={section.title}>
                  <h2 className="text-xl font-medium text-dcg-ink">
                    {section.title}
                  </h2>

                  {section.paragraphs?.map((paragraph, index) => (
                    <p
                      key={`${section.title}-paragraph-${index}`}
                      className="text-base mt-4 text-dcg-slate"
                    >
                      {paragraph}
                    </p>
                  ))}

                  {section.bullets?.length ? (
                    <ul className="text-base mt-4 list-disc space-y-2 pl-5 text-dcg-slate marker:text-slate-400">
                      {section.bullets.map((bullet, index) => (
                        <li key={`${section.title}-bullet-${index}`}>
                          {bullet}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </section>
              ))}
            </div>

            {pdfHref ? (
              <div className="mt-10 border-t border-slate-200 pt-6">
                <a
                  href={pdfHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-medium text-dcg-blue hover:underline"
                >
                  {pdfLabel}
                </a>
              </div>
            ) : null}
          </article>
        </div>
      </section>
    </div>
  );
}
