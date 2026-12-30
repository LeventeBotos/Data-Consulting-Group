"use client";

import type { ComponentType, ReactNode } from "react";
import { Check, Minus } from "lucide-react";
import { motion, useTransform } from "motion/react";
import { cn } from "@/lib/utils";
import { Count, Line, Step, useStep } from "./scroll";

/*
 * One illustration per outcome, in the order of `outcomes` in lib/platforms.ts.
 * All people, companies and figures are invented examples. The pictures
 * are black, white and grey. The gradient of the solution marks the one
 * thing to look at. Scrolling draws them, see scroll.tsx.
 */

function Heading({ children, note }: { children: ReactNode; note?: string }) {
  return (
    <div className="mb-6 flex items-baseline justify-between gap-4 border-b border-slate-200 pb-4">
      <p className="text-base font-medium text-dcg-ink">{children}</p>
      {note ? <p className="shrink-0 text-sm text-dcg-slate">{note}</p> : null}
    </div>
  );
}

function Bar({ value, strong, at }: { value: number; strong?: boolean; at: number }) {
  return (
    <div className="h-1 w-full bg-slate-100">
      <Line
        at={at}
        span={0.3}
        width={`${value}%`}
        className={cn("h-full", strong ? "bg-[image:var(--gradient)]" : "bg-slate-400")}
      />
    </div>
  );
}

/** Uncovers a drawing from left to right. */
function Wipe({ at, span, className, children }: { at: number; span: number; className?: string; children: ReactNode }) {
  const step = useStep(at, span);
  const clipPath = useTransform(step, (value) => `inset(0 ${(1 - value) * 100}% 0 0)`);
  return (
    <motion.div className={className} style={{ clipPath }}>
      {children}
    </motion.div>
  );
}

/** The solution's gradient for lines in an SVG, from x1 to x2 in its own units. */
function SvgGradient({ id, x1, x2 }: { id: string; x1: number; x2: number }) {
  return (
    <defs>
      <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={x1} y1={0} x2={x2} y2={0}>
        <stop offset="0" stopColor="var(--c1)" />
        <stop offset="1" stopColor="var(--c2)" />
      </linearGradient>
    </defs>
  );
}

/* Personalization AI */

const touchpoints = [
  ["Web", "Viewed trail shoes twice"],
  ["App", "Saved size 42"],
  ["Email", "Opened the spring offer"],
  ["Service", "Asked about returns"],
];

function UnifiedProfile() {
  return (
    <div className="grid h-80 grid-cols-[1fr_2.5rem_1fr] sm:grid-cols-[1fr_6rem_1fr]">
      <ul className="flex flex-col">
        {touchpoints.map(([channel, event], index) => (
          <Step as="li" key={channel} at={index * 0.09} x={-24} y={0} className="flex flex-1 items-center">
            <div className="w-full border-b border-slate-200 pb-3">
              <p className="text-sm text-dcg-slate">{channel}</p>
              <p className="text-sm font-medium text-dcg-ink sm:text-base">{event}</p>
            </div>
          </Step>
        ))}
      </ul>
      <Wipe at={0.35} span={0.25} className="h-full">
        <svg
          aria-hidden
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="h-full w-full"
          fill="none"
        >
        <SvgGradient id="profile-lines" x1={0} x2={100} />
          {touchpoints.map(([channel], index) => {
          const y = ((index + 0.5) / touchpoints.length) * 100;
          return (
              <path
                key={channel}
                d={`M4 ${y} C55 ${y} 45 50 100 50`}
                vectorEffect="non-scaling-stroke"
                strokeWidth={1.5}
                stroke="url(#profile-lines)"
              />
            );
          })}
        </svg>
      </Wipe>
      <div className="self-center">
        <Step as="p" at={0.55} className="pb-3 pl-3 text-xl font-medium text-dcg-ink">
          Maya L.
        </Step>
        <Line at={0.55} span={0.2} className="h-0.5 bg-dcg-ink" />
        <dl className="space-y-4 pl-3 pt-4 text-sm sm:text-base">
          {[
            ["Looking for", "Trail shoes, size 42"],
            ["Holding back", "Unsure about returns"],
            ["Consent", "Email and app"],
          ].map(([term, detail], index) => (
            <Step key={term} at={0.65 + index * 0.1}>
              <dt className="text-dcg-slate">{term}</dt>
              <dd className="font-medium text-dcg-ink">{detail}</dd>
            </Step>
          ))}
        </dl>
      </div>
    </div>
  );
}

const actions = [
  { name: "Show free returns on the product page", score: 81, note: "Shown now, on web" },
  { name: "Remind in the app that size 42 is in stock", score: 64, note: "Next, if Maya leaves" },
  { name: "Send a 10% discount", score: 52, note: "Blocked: an offer went out this week", blocked: true },
  { name: "Send the newsletter", score: 23, note: "Not relevant today" },
];

/** Crossed out by a line that also follows wrapped text. */
function Struck({ at, children }: { at: number; children: string }) {
  const step = useStep(at, 0.15);
  const backgroundSize = useTransform(step, (value) => `${value * 100}% 1.5px`);
  return (
    <motion.span
      className="bg-[linear-gradient(currentColor,currentColor)] bg-[position:0_55%] bg-no-repeat"
      style={{ backgroundSize }}
    >
      {children}
    </motion.span>
  );
}

function NextAction() {
  return (
    <div className="flex flex-col">
      <Heading note="Likelihood to help">What should Maya see next?</Heading>
      <ol className="space-y-6">
        {actions.map((action, index) => (
          <li key={action.name}>
            <div className="mb-2 flex justify-between gap-4 text-base">
              <span className="font-medium text-dcg-ink">
                {action.blocked ? <Struck at={0.75}>{action.name}</Struck> : action.name}
              </span>
              <span className="tabular-nums text-dcg-ink">
                <Count to={action.score} suffix="%" at={index * 0.1} />
              </span>
            </div>
            <Bar value={action.score} strong={index === 0} at={index * 0.1} />
            <Step as="p" at={0.55 + index * 0.1} y={8} className="mt-2 text-sm text-dcg-slate">
              {action.note}
            </Step>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Experiment() {
  const personalised = "M0 216 C70 208 110 188 170 160 S290 92 360 74 S450 50 500 40";
  const holdout = "M0 218 C70 214 120 208 180 200 S320 190 380 184 S460 178 500 176";
  return (
    <div className="flex flex-col">
      <Heading note="Orders per 100 visitors">Personalized journey against a holdout group</Heading>
      <div className="relative">
        <svg aria-hidden viewBox="0 0 500 240" preserveAspectRatio="none" className="absolute inset-0 h-64 w-full">
          {[40, 100, 160, 220].map((y) => (
            <path key={y} d={`M0 ${y}H500`} vectorEffect="non-scaling-stroke" className="stroke-slate-200" />
          ))}
        </svg>
        <Wipe at={0.05} span={0.7} className="relative">
        <svg
          role="img"
          aria-label="Example chart: over six weeks the personalized group pulls ahead of the holdout group"
          viewBox="0 0 500 240"
          preserveAspectRatio="none"
          className="h-64 w-full"
          fill="none"
        >
          <SvgGradient id="lift" x1={0} x2={500} />
          <path
            d={`${personalised} L500 176 C460 178 440 180 380 184 S240 194 180 200 S70 214 0 218Z`}
            fill="url(#lift)"
            fillOpacity={0.16}
          />
          <path d={holdout} vectorEffect="non-scaling-stroke" strokeWidth={2} className="stroke-slate-500" />
          <path
            d={personalised}
            vectorEffect="non-scaling-stroke"
            strokeWidth={2.5}
            stroke="url(#lift)"
          />
        </svg>
        </Wipe>
        <Step as="p" at={0.7} className="absolute right-0 top-0 text-sm font-medium text-dcg-ink">Personalized</Step>
        <Step as="p" at={0.7} className="absolute bottom-8 right-0 text-sm text-dcg-slate">Holdout</Step>
        <Step as="p" at={0.82} className="absolute left-[62%] top-[48%] text-base font-medium text-dcg-ink">Lift</Step>
      </div>
      <div className="mt-3 flex justify-between text-sm text-dcg-slate">
        <span>Week 1</span>
        <span>Week 6</span>
      </div>
    </div>
  );
}

/* Conversational Analytics & Commerce */

function Bubble({ customer, at, children }: { customer?: boolean; at: number; children: ReactNode }) {
  return (
    <Step
      at={at}
      x={customer ? 16 : -16}
      y={0}
      className={cn(
        "max-w-[80%] rounded-lg px-4 py-3 text-base",
        customer ? "ml-auto bg-dcg-ink text-white" : "bg-slate-100 text-dcg-ink",
      )}
    >
      {children}
    </Step>
  );
}

function SellingThread() {
  return (
    <div className="flex flex-col gap-3">
      <Bubble customer at={0}>I need a waterproof jacket before Friday</Bubble>
      <Bubble at={0.2}>This one is in stock in your size and arrives on Thursday.</Bubble>
      <Step at={0.38} className="flex max-w-[80%] items-baseline justify-between gap-4 border-y border-slate-200 px-4 py-4 text-base">
        <div>
          <p className="font-medium text-dcg-ink">Ridge rain shell</p>
          <p className="text-sm text-dcg-slate">Size M, in stock</p>
        </div>
        <p className="tabular-nums text-dcg-ink">£140</p>
      </Step>
      <Bubble customer at={0.6}>Great, order it to my home address</Bubble>
      <Bubble at={0.8}>
        <span className="flex gap-2">
          <Check aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-[var(--c1)]" strokeWidth={2.5} />
          Order placed. Tracking will follow in this chat.
        </span>
      </Bubble>
    </div>
  );
}

const topics = [
  { name: "Will it arrive in time?", count: 38 },
  { name: "Which size do I need?", count: 27 },
  { name: "Is it cheaper elsewhere?", count: 21 },
  { name: "How do returns work?", count: 14 },
];

function Topics() {
  return (
    <div className="flex flex-col">
      <Heading note="Conversations">What 100 customers asked about</Heading>
      <ul className="space-y-6">
        {topics.map((topic, index) => (
          <li key={topic.name}>
            <p className="mb-2 flex justify-between gap-4 text-base text-dcg-ink">
              <span className="font-medium">{topic.name}</span>
              <span className="tabular-nums">
                <Count to={topic.count} at={index * 0.18} />
              </span>
            </p>
            <Bar value={(topic.count / topics[0].count) * 100} strong={index === 0} at={index * 0.18} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function Handoff() {
  return (
    <div className="flex flex-col gap-6">
      <Bubble customer at={0}>
        Someone used my card{" "}
        <span className="whitespace-nowrap rounded border border-white/40 px-1.5 py-0.5 text-sm">
          number hidden
        </span>
        . Can you refund it?
      </Bubble>
      <div>
        <div className="mb-2 flex justify-between text-base text-dcg-ink">
          <span className="font-medium">Confidence in the answer</span>
          <span className="tabular-nums">
            <Count to={41} suffix="%" at={0.2} />
          </span>
        </div>
        <div className="relative">
          <Bar value={41} strong at={0.2} />
          <span aria-hidden className="absolute -inset-y-1.5 left-[75%] w-px bg-dcg-ink" />
        </div>
        <Step as="p" at={0.5} y={8} className="mt-3 text-right text-sm text-dcg-slate">
          Below 75%, a person takes over
        </Step>
      </div>
      <Step at={0.7} span={0.25} y={24} className="border-t border-slate-200 pt-5 text-dcg-ink">
        <p className="text-base font-medium">Passed to Priya, payments team</p>
        <p className="mt-1 text-base text-dcg-slate">
          Priya sees the whole conversation, so the customer does not repeat anything.
        </p>
      </Step>
    </div>
  );
}

/* DCG 360 Salesforce Assessment */

const checks = ["Complete", "Unique", "In use"];
const objects: [string, number[]][] = [
  ["Accounts", [82, 71, 90]],
  ["Contacts", [64, 48, 77]],
  ["Opportunities", [58, 93, 85]],
  ["Cases", [88, 96, 69]],
];

function DataQuality() {
  return (
    <div className="flex flex-col">
      <Heading note="Share of records">Where the data needs work</Heading>
      <table className="w-full table-fixed text-left">
        <thead>
          <tr className="text-sm text-dcg-slate">
            <th className="w-[31%] font-normal">
              <span className="sr-only">Object</span>
            </th>
            {checks.map((check) => (
              <th key={check} scope="col" className="pb-2 font-normal">
                {check}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {objects.map(([object, scores], row) => (
            <tr key={object} className="border-t border-slate-200">
              <th scope="row" className="text-sm font-medium text-dcg-ink sm:text-base">
                {object}
              </th>
              {scores.map((score, index) => {
                const weak = score < 60;
                return (
                  <td
                    key={checks[index]}
                    className={cn(
                      "h-16 text-base tabular-nums",
                      weak ? "font-medium text-dcg-ink" : "text-dcg-slate",
                    )}
                  >
                    <span className="relative inline-block py-1">
                      <Count to={score} suffix="%" at={row * 0.1 + index * 0.05} />
                      {weak ? (
                        <Line
                          at={0.72}
                          className="absolute inset-x-0 bottom-0 h-0.5 bg-[image:var(--gradient)]"
                        />
                      ) : null}
                    </span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 border-t border-slate-200 pt-4 text-base text-dcg-ink">
        <Step as="span" at={0.82} y={0}>
          Start with duplicate contacts and missing opportunity fields.
        </Step>
      </p>
    </div>
  );
}

const stages = [
  { name: "Qualify", days: 6 },
  { name: "Discovery", days: 11 },
  { name: "Proposal", days: 9 },
  { name: "Pricing approval", days: 27, note: "Requests wait in email. A flow can route them." },
  { name: "Close", days: 5 },
];

function Friction() {
  return (
    <div className="flex flex-col">
      <Heading note="Average days">How long a deal stays in each stage</Heading>
      <ol className="space-y-5">
        {stages.map((stage, index) => (
          <li key={stage.name}>
            <div className="mb-2 flex justify-between text-base text-dcg-ink">
              <span className="font-medium">{stage.name}</span>
              <span className="tabular-nums">
                <Count to={stage.days} at={index * 0.14} />
              </span>
            </div>
            <Bar value={(stage.days / 27) * 100} strong={Boolean(stage.note)} at={index * 0.14} />
            {stage.note ? (
              <Step as="p" at={0.8} y={8} className="mt-2 text-sm text-dcg-slate">
                {stage.note}
              </Step>
            ) : null}
          </li>
        ))}
      </ol>
    </div>
  );
}

const useCases: [string, boolean[]][] = [
  ["Case summaries", [true, true, true]],
  ["Email drafts", [true, true, true]],
  ["Forecast assistant", [true, false, true]],
  ["Agents that update records", [false, false, true]],
];

/** From the start to the end of the gradient, one step per column. */
const checkColors = [
  "text-[var(--c1)]",
  "text-[color-mix(in_srgb,var(--c1),var(--c2))]",
  "text-[var(--c2)]",
];

function Readiness() {
  return (
    <div className="flex flex-col">
      <Heading>Which AI use cases can start now</Heading>
      <table className="w-full text-left text-sm sm:text-base">
        <thead>
          <tr className="text-sm text-dcg-slate">
            <th className="w-2/5 pb-3 font-normal">Use case</th>
            {["Access", "Data", "Audit"].map((name) => (
              <th key={name} scope="col" className="pb-3 text-center font-normal">
                {name}
              </th>
            ))}
            <th scope="col" className="pb-3 text-right font-normal">Result</th>
          </tr>
        </thead>
        <tbody>
          {useCases.map(([name, passed], row) => {
            const ready = passed.every(Boolean);
            return (
              <tr key={name} className="border-t border-slate-200">
                <th scope="row" className="py-5 pr-2 font-medium text-dcg-ink">
                  {name}
                </th>
                {passed.map((ok, index) => (
                  <td key={index}>
                    <Step
                      at={index * 0.2 + row * 0.05}
                      y={8}
                      className={cn(
                        "flex justify-center",
                        ok ? checkColors[index] : "text-slate-500",
                      )}
                    >
                      {ok ? <Check aria-hidden className="h-5 w-5" /> : <Minus aria-hidden className="h-5 w-5" />}
                      <span className="sr-only">{ok ? "Passed" : "Needs work"}</span>
                    </Step>
                  </td>
                ))}
                <td className={cn("text-right", ready ? "font-medium text-dcg-ink" : "text-dcg-slate")}>
                  <Step at={0.7 + row * 0.05} x={-12} y={0}>
                    {ready ? "Start" : "Fix first"}
                  </Step>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/* Smart Banking AI */

const clientFacts = [
  ["Core banking", "3 accounts, 1 loan"],
  ["CRM", "Last meeting 12 November"],
  ["Credit bureau", "Rating stable"],
  ["Conversations", "Asked about euro payments"],
];

/** Runs from a source to the client in the middle. */
function Spoke({ x, y, at }: { x: number; y: number; at: number }) {
  const step = useStep(at, 0.25);
  return (
    <motion.line
      x1={x}
      y1={y}
      x2={useTransform(step, [0, 1], [x, 50])}
      y2={useTransform(step, [0, 1], [y, 50])}
      vectorEffect="non-scaling-stroke"
      strokeWidth={1.5}
      stroke="url(#spokes)"
    />
  );
}

function ClientView() {
  return (
    <div className="relative grid h-80 grid-cols-2 sm:h-96 grid-rows-[1fr_auto_1fr] gap-x-6 sm:gap-x-24">
      <svg
        aria-hidden
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
      >
        <SvgGradient id="spokes" x1={22} x2={78} />
        {[[22, 14], [78, 14], [22, 86], [78, 86]].map(([x, y], index) => (
          <Spoke key={index} x={x} y={y} at={0.3 + index * 0.08} />
        ))}
      </svg>
      {clientFacts.map(([source, fact], index) => (
        <Step
          key={source}
          at={index * 0.08}
          y={index < 2 ? -20 : 20}
          className={cn(
            "relative bg-white p-3 text-center",
            index < 2 ? "row-start-1 self-start" : "row-start-3 self-end",
          )}
        >
          <p className="text-sm text-dcg-slate">{source}</p>
          <p className="mt-1 text-sm font-medium text-dcg-ink sm:text-base">{fact}</p>
        </Step>
      ))}
      <div className="relative col-span-2 row-start-2 mx-auto rounded-lg bg-white">
        <Step
          at={0.6}
          span={0.25}
          y={0}
          className="rounded-lg bg-dcg-ink px-6 py-5 text-center text-white"
        >
          <p className="text-xl font-medium">Harlow Foods Ltd</p>
          <p className="mt-1 text-sm text-white/75">Commercial client since 2014</p>
        </Step>
      </div>
    </div>
  );
}

const moves = [
  ["Revenue", "Offer a euro hedge", "Euro payments have doubled since June"],
  ["Retention", "Call before the loan renews", "The facility ends in 60 days"],
  ["Risk", "Review buyer exposure", "Two invoices from the largest buyer are late"],
];

function NextMoves() {
  return (
    <div className="flex flex-col">
      <Heading note="Ranked for this week">Harlow Foods Ltd</Heading>
      <ol className="divide-y divide-slate-200">
        {moves.map(([kind, action, reason], index) => (
          <Step as="li" key={action} at={index * 0.25} span={0.25} y={32} className="relative py-5 pl-5">
            {index === 0 ? (
              <Line vertical at={0.75} span={0.2} className="absolute inset-y-0 left-0 w-0.5 bg-[image:var(--gradient-down)]" />
            ) : null}
            <div className="flex items-baseline justify-between gap-4">
              <p className="text-lg font-medium text-dcg-ink">{action}</p>
              <p className="shrink-0 text-sm text-dcg-slate">{kind}</p>
            </div>
            <p className="mt-1 text-base text-dcg-slate">{reason}</p>
          </Step>
        ))}
      </ol>
    </div>
  );
}

const trail = [
  { time: "09:02", what: "AI drafts a follow-up email", who: "Copilot" },
  { time: "09:03", what: "Wording checked against policy", who: "Copilot" },
  { time: "09:10", what: "Banker changes one sentence", who: "Relationship manager", person: true },
  { time: "09:14", what: "Email approved", who: "Supervisor", person: true },
  { time: "09:15", what: "Sent and logged in the CRM", who: "Copilot" },
];

function AuditTrail() {
  return (
    <div className="flex flex-col">
      <Heading>Every step is recorded</Heading>
      <ol>
        {trail.map((step, index) => (
          <Step as="li" key={step.time} at={index * 0.17} y={0} className="grid grid-cols-[3rem_1.5rem_1fr] gap-x-3">
            <span className="text-sm leading-6 tabular-nums text-dcg-slate">{step.time}</span>
            <span aria-hidden className="relative flex justify-center">
              {index < trail.length - 1 ? (
                <Line vertical at={index * 0.17 + 0.05} className="absolute -bottom-2 top-3 w-px bg-slate-300" />
              ) : null}
              <span
                className={cn(
                  "relative mt-1.5 h-2.5 w-2.5 rounded-full border",
                  step.person ? "border-transparent bg-[image:var(--gradient)] bg-origin-border" : "border-slate-400 bg-white",
                )}
              />
            </span>
            <div className="pb-5">
              <p className="text-base font-medium text-dcg-ink">{step.what}</p>
              <p className="text-sm text-dcg-slate">{step.who}</p>
            </div>
          </Step>
        ))}
      </ol>
      <Step as="p" at={0.34} className="flex items-center gap-2 text-sm text-dcg-ink">
        <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-[image:var(--gradient)]" />
        Decided by a person
      </Step>
    </div>
  );
}

/* Manufacturing & Production */

/** A block on a track that moves from its old place to a new one. In percent. */
function Moved({
  from,
  to,
  width,
  at,
  strong,
}: {
  from: number;
  to: number;
  width: number;
  at: number;
  strong?: boolean;
}) {
  const step = useStep(at, 0.35);
  const left = useTransform(step, [0, 1], [`${from}%`, `${to}%`]);
  return (
    <>
      {from !== to ? (
        <span
          aria-hidden
          className="absolute inset-y-0 rounded border border-dashed border-slate-400"
          style={{ left: `${from}%`, width: `${width}%` }}
        />
      ) : null}
      <motion.span
        aria-hidden
        className={cn("absolute inset-y-0 rounded", strong ? "bg-[image:var(--gradient)]" : "bg-slate-300")}
        style={{ left, width: `${width}%` }}
      />
    </>
  );
}

type Stop = { from: number; to: number; cause?: boolean };

/** Minutes since the shift started at 06:00. A shift is 480 minutes. */
const lines: { name: string; stops: Stop[] }[] = [
  { name: "Press", stops: [{ from: 90, to: 105 }] },
  { name: "Welding", stops: [{ from: 278, to: 298 }] },
  { name: "Paint", stops: [{ from: 260, to: 298, cause: true }] },
  { name: "Packing", stops: [{ from: 268, to: 306 }] },
];

function LineStatus() {
  return (
    <div className="flex flex-col">
      <Heading note="Morning shift">Which line caused the delay?</Heading>
      <ul className="space-y-4">
        {lines.map((line, index) => (
          <li key={line.name} className="grid grid-cols-[4.5rem_1fr] items-center gap-3 sm:grid-cols-[6rem_1fr]">
            <span className="text-base font-medium text-dcg-ink">{line.name}</span>
            <Wipe at={index * 0.08} span={0.5} className="relative h-9 bg-slate-200">
              {line.stops.map((stop) => (
                <span
                  key={stop.from}
                  className={cn(
                    "absolute inset-y-0",
                    stop.cause ? "bg-[image:var(--gradient)]" : "bg-slate-500",
                  )}
                  style={{
                    left: `${(stop.from / 480) * 100}%`,
                    width: `${((stop.to - stop.from) / 480) * 100}%`,
                  }}
                />
              ))}
            </Wipe>
          </li>
        ))}
      </ul>
      <div className="mt-2 flex justify-between pl-[5.25rem] text-sm tabular-nums text-dcg-slate sm:pl-[6.75rem]">
        <span>06:00</span>
        <span>10:00</span>
        <span>14:00</span>
      </div>
      <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-dcg-slate">
        {[
          ["Running", "bg-slate-200"],
          ["Waiting or changeover", "bg-slate-500"],
          ["Cause", "bg-[image:var(--gradient)]"],
        ].map(([label, color]) => (
          <li key={label} className="flex items-center gap-2">
            <span aria-hidden className={cn("h-3 w-3", color)} />
            {label}
          </li>
        ))}
      </ul>
      <Step as="p" at={0.75} y={8} className="mt-5 border-t border-slate-200 pt-4 text-base text-dcg-ink">
        Paint stopped for 38 minutes. Welding and packing had to wait for it.
      </Step>
    </div>
  );
}

function FailureForecast() {
  return (
    <div className="flex flex-col">
      <Heading note="Vibration">Gearbox on press 2</Heading>
      <div className="relative h-64">
        <svg aria-hidden viewBox="0 0 500 240" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" fill="none">
          {[120, 180, 239].map((y) => (
            <path key={y} d={`M0 ${y}H500`} vectorEffect="non-scaling-stroke" className="stroke-slate-200" />
          ))}
          <path d="M0 60H500" vectorEffect="non-scaling-stroke" strokeWidth={1.5} className="stroke-dcg-ink" />
        </svg>
        <Wipe at={0} span={0.75} className="absolute inset-0">
          <svg
            role="img"
            aria-label="Example chart: vibration rises slowly and is expected to pass the limit within four days"
            viewBox="0 0 500 240"
            preserveAspectRatio="none"
            className="h-full w-full"
            fill="none"
          >
            <SvgGradient id="failure" x1={325} x2={500} />
            <path
              d="M0 206 L20 200 L40 208 L60 198 L80 204 L100 195 L120 202 L140 192 L160 197 L180 186 L200 192 L220 179 L240 183 L260 169 L280 172 L300 157 L325 152"
              vectorEffect="non-scaling-stroke"
              strokeWidth={2}
              strokeLinejoin="round"
              className="stroke-slate-500"
            />
            <path
              d="M325 152 C380 130 425 92 500 14"
              vectorEffect="non-scaling-stroke"
              strokeWidth={2.5}
              strokeDasharray="7 5"
              stroke="url(#failure)"
            />
          </svg>
        </Wipe>
        <p className="absolute left-0 top-[25%] -translate-y-full pb-1 text-sm text-dcg-ink">Safe limit</p>
        <Line vertical at={0.7} className="absolute bottom-0 left-[78%] top-[52%] w-px bg-dcg-ink" />
        <Step at={0.8} y={8} className="absolute bottom-1 right-[22%] pr-3 text-right">
          <p className="text-base font-medium text-dcg-ink">Service booked</p>
          <p className="text-sm text-dcg-slate">Thursday, between two orders</p>
        </Step>
      </div>
      <div className="relative mt-3 h-5 text-sm text-dcg-slate">
        <span className="absolute left-0">8 days ago</span>
        <span className="absolute left-[65%] -translate-x-1/2">Today</span>
        <span className="absolute right-0">In 4 days</span>
      </div>
    </div>
  );
}

const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri"];

/** Places are days from Monday. Together the orders fill one line for a week. */
const orders = [
  { name: "Brackets", due: "Due Tuesday", from: 0, to: 0, days: 1 },
  { name: "Pump housings", due: "Due Friday", from: 1, to: 3, days: 2, late: true },
  { name: "Valve covers", due: "Due Thursday", from: 3, to: 1, days: 1 },
  { name: "Flanges", due: "Due Friday", from: 4, to: 2, days: 1 },
];

function Replan() {
  return (
    <div className="flex flex-col">
      <Heading note="Line 3, this week">Castings arrive two days late</Heading>
      <div className="grid grid-cols-[6.5rem_1fr] gap-x-3 sm:grid-cols-[8rem_1fr]">
        <div className="col-start-2 grid grid-cols-5 pb-2 text-sm text-dcg-slate">
          {weekdays.map((day) => (
            <span key={day}>{day}</span>
          ))}
        </div>
      </div>
      <ul>
        {orders.map((order, index) => (
          <li
            key={order.name}
            className="grid grid-cols-[6.5rem_1fr] items-center gap-x-3 border-t border-slate-200 py-2 sm:grid-cols-[8rem_1fr]"
          >
            <div>
              <p className="text-sm font-medium text-dcg-ink sm:text-base">{order.name}</p>
              <p className="text-sm text-dcg-slate">{order.due}</p>
            </div>
            <div className="relative h-8">
              <Moved
                from={order.from * 20}
                to={order.to * 20}
                width={order.days * 20}
                at={order.late ? 0.2 : 0.3 + index * 0.05}
                strong={order.late}
              />
            </div>
          </li>
        ))}
      </ul>
      <Step as="p" at={0.8} y={8} className="border-t border-slate-200 pt-4 text-base text-dcg-ink">
        Pump housings move to Thursday. Every order still ships on time.
      </Step>
    </div>
  );
}

/* DCG Energy */

function DayAhead() {
  const demand = "M0 176 C50 190 80 186 115 150 S180 100 235 104 S330 84 385 48 S460 92 500 140";
  const supply = "M0 196 C60 200 100 192 140 150 S215 62 260 62 S340 118 385 172 S460 196 500 192";
  return (
    <div className="flex flex-col">
      <Heading note="Megawatts">Tomorrow, hour by hour</Heading>
      <div className="relative h-60">
        <svg aria-hidden viewBox="0 0 500 240" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
          {[60, 120, 180, 239].map((y) => (
            <path key={y} d={`M0 ${y}H500`} vectorEffect="non-scaling-stroke" className="stroke-slate-200" />
          ))}
        </svg>
        <Wipe at={0} span={0.65} className="absolute inset-0">
          <svg
            role="img"
            aria-label="Example chart: solar and wind cover demand at midday but fall well below it in the evening"
            viewBox="0 0 500 240"
            preserveAspectRatio="none"
            className="h-full w-full"
            fill="none"
          >
            <SvgGradient id="supply" x1={0} x2={500} />
            <path d={`${supply} V240 H0Z`} fill="url(#supply)" fillOpacity={0.16} />
            <path d={supply} vectorEffect="non-scaling-stroke" strokeWidth={2.5} stroke="url(#supply)" />
            <path d={demand} vectorEffect="non-scaling-stroke" strokeWidth={2} className="stroke-dcg-ink" />
          </svg>
        </Wipe>
        <Step as="p" at={0.55} className="absolute left-[77%] top-[4%] text-sm font-medium text-dcg-ink">
          Demand
        </Step>
        <Step as="p" at={0.45} className="absolute left-[42%] top-[8%] -translate-x-1/2 text-sm text-dcg-slate">
          Solar and wind
        </Step>
        <Line vertical at={0.65} className="absolute left-[77%] top-[21%] h-[50%] w-px bg-dcg-ink" />
        <Step as="p" at={0.75} className="absolute left-[77%] top-[46%] pl-2 text-base font-medium text-dcg-ink">
          Gap
        </Step>
      </div>
      <div className="mt-3 flex justify-between text-sm tabular-nums text-dcg-slate">
        {["00:00", "06:00", "12:00", "18:00", "24:00"].map((time) => (
          <span key={time}>{time}</span>
        ))}
      </div>
      <Step as="p" at={0.82} y={8} className="mt-4 border-t border-slate-200 pt-4 text-base text-dcg-ink">
        Charge the battery at midday and use it from 17:00.
      </Step>
    </div>
  );
}

/** Example price for each hour of a day, as a share of the highest. */
const prices = [46, 42, 40, 39, 41, 48, 62, 78, 82, 70, 52, 34, 26, 24, 30, 48, 68, 90, 100, 96, 84, 70, 58, 50];
const CHEAP_FROM = 11;
const RUN_HOURS = 4;
const OLD_FROM = 17;

function PriceBar({ price, hour }: { price: number; hour: number }) {
  const step = useStep(hour * 0.012, 0.25);
  const cheap = hour >= CHEAP_FROM && hour < CHEAP_FROM + RUN_HOURS;
  const mix = ((hour - CHEAP_FROM) / (RUN_HOURS - 1)) * 100;
  return (
    <span className="flex h-full items-end px-px sm:px-0.5">
      <motion.span
        className={cn("block w-full origin-bottom rounded-t-sm", !cheap && "bg-slate-300")}
        style={{
          height: `${price}%`,
          scaleY: step,
          ...(cheap ? { backgroundColor: `color-mix(in srgb, var(--c2) ${mix}%, var(--c1))` } : null),
        }}
      />
    </span>
  );
}

function ShiftLoad() {
  return (
    <div className="flex flex-col">
      <Heading note="Price per hour">When should the cold store cool down?</Heading>
      <div
        role="img"
        aria-label="Example chart: power is cheapest from 11:00 to 15:00 and most expensive from 17:00 to 21:00"
        className="grid h-40 grid-cols-[repeat(24,minmax(0,1fr))] border-b border-slate-300"
      >
        {prices.map((price, hour) => (
          <PriceBar key={hour} price={price} hour={hour} />
        ))}
      </div>
      <div className="mt-2 flex justify-between text-sm tabular-nums text-dcg-slate">
        {["00:00", "06:00", "12:00", "18:00", "24:00"].map((time) => (
          <span key={time}>{time}</span>
        ))}
      </div>
      <p className="mb-2 mt-5 text-base font-medium text-dcg-ink">Cooling</p>
      <div className="relative h-8 bg-slate-100">
        <Moved
          from={(OLD_FROM / 24) * 100}
          to={(CHEAP_FROM / 24) * 100}
          width={(RUN_HOURS / 24) * 100}
          at={0.4}
          strong
        />
      </div>
      <Step as="p" at={0.8} y={8} className="mt-4 text-base text-dcg-ink">
        Moved from the evening peak to 11:00. The temperature stays within its limits.
      </Step>
    </div>
  );
}

const siteDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** Share of full load for an hour of a day in an office open on weekdays. */
const loadAt = (day: number, hour: number) => {
  const open = hour >= 7 && hour < 19;
  if (!open) return 0.1;
  const shoulder = hour === 7 || hour === 18;
  return (shoulder ? 0.35 : 0.6) + ((day * 3 + hour * 5) % 4) * 0.04;
};

function SiteWaste() {
  return (
    <div className="flex flex-col">
      <Heading note="Closed at weekends">Energy use in one office, by hour</Heading>
      <div
        role="img"
        aria-label="Example heat map: energy use on Saturday and Sunday is as high as on working days"
        className="space-y-1"
      >
        {siteDays.map((day, row) => {
          const weekend = row > 4;
          return (
            <div key={day} className="grid grid-cols-[2.5rem_1fr] items-center gap-2">
              <span className={cn("text-sm", weekend ? "font-medium text-dcg-ink" : "text-dcg-slate")}>{day}</span>
              <Wipe
                at={weekend ? 0.5 + (row - 5) * 0.08 : row * 0.07}
                span={0.25}
                className="grid grid-cols-[repeat(24,minmax(0,1fr))] gap-px sm:gap-0.5"
              >
                {Array.from({ length: 24 }, (_, hour) => {
                  const load = loadAt(row, hour);
                  const wasted = weekend && load > 0.1;
                  return (
                    <span
                      key={hour}
                      className={cn("h-7", !wasted && "bg-slate-500")}
                      style={
                        wasted
                          ? { backgroundColor: `color-mix(in srgb, var(--c2) ${((hour - 7) / 11) * 100}%, var(--c1))` }
                          : { opacity: load }
                      }
                    />
                  );
                })}
              </Wipe>
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex justify-between pl-12 text-sm tabular-nums text-dcg-slate">
        {["00:00", "12:00", "24:00"].map((time) => (
          <span key={time}>{time}</span>
        ))}
      </div>
      <Step as="p" at={0.8} y={8} className="mt-4 border-t border-slate-200 pt-4 text-base text-dcg-ink">
        Ventilation runs all weekend in an empty building. Its timer needs changing.
      </Step>
    </div>
  );
}

export const outcomeVisuals: Record<string, ComponentType[]> = {
  "personalization-ai": [UnifiedProfile, NextAction, Experiment],
  "conversational-analytics-commerce": [SellingThread, Topics, Handoff],
  "dcg-360-salesforce-assessment": [DataQuality, Friction, Readiness],
  "smart-banking-ai": [ClientView, NextMoves, AuditTrail],
  "manufacturing-production": [LineStatus, FailureForecast, Replan],
  "dcg-energy": [DayAhead, ShiftLoad, SiteWaste],
};
