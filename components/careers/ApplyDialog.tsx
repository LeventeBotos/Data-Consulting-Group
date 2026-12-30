"use client";

import { type DragEvent, type FormEvent, type ReactNode, useEffect, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Check, ChevronDown, FileText, Loader2, Upload, X } from "lucide-react";
import TurnstileWidget, { turnstileSiteKey, type TurnstileHandle } from "@/components/TurnstileWidget";
import { Button } from "@/components/ui/button";
import { collect } from "@/lib/collect";
import { CV_ACCEPT, CV_MAX_BYTES } from "@/lib/cv";
import type { PublicJob } from "@/lib/jobs/types";
import { cn } from "@/lib/utils";

const EXPERIENCE = ["0-2 years", "3-6 years", "7-9 years", "10-14 years", "15+ years"];
const NOTICE = ["Available now", "Within 2 weeks", "1 month", "2 months", "3 months or more"];
const MESSAGE_MIN = 30;
const MAX_KB = Math.round(CV_MAX_BYTES / 1024);

const EMPTY = {
  name: "",
  email: "",
  location: "",
  experience: "",
  noticePeriod: "",
  linkedin: "",
  portfolio: "",
  resumeUrl: "",
  message: "",
};
type Values = typeof EMPTY;
type Field = keyof Values | "cv";
type Errors = Partial<Record<Field, string>>;
type Status = "idle" | "submitting" | "submitted";

/** Order matters: the first invalid field in this list receives focus. */
const FIELDS: Field[] = [
  "name", "email", "location", "experience", "noticePeriod", "linkedin", "portfolio", "cv", "resumeUrl", "message",
];
const fieldId = (field: Field) => `apply-${field}`;

/** People paste "linkedin.com/in/me"; the API needs a full URL. */
const withProtocol = (value: string) => {
  const v = value.trim();
  return v && !/^[a-z][a-z0-9+.-]*:/i.test(v) ? `https://${v}` : v;
};

function isWebLink(value: string): boolean {
  if (!/^https?:\/\/\S+$/i.test(value)) return false;
  try {
    return new URL(value).hostname.includes(".");
  } catch {
    return false;
  }
}

function checkFile(file: File): string | undefined {
  if (!/\.(pdf|docx)$/i.test(file.name)) return "Please choose a PDF or DOCX file.";
  if (file.size === 0) return "That file is empty. Please choose another one.";
  if (file.size > CV_MAX_BYTES) {
    return `That file is ${Math.ceil(file.size / 1024)} KB and the limit is ${MAX_KB} KB. Try a smaller version, or share a link instead.`;
  }
}

function validate(values: Values, file: File | null, useLink: boolean): Errors {
  const errors: Errors = {};
  if (!values.name.trim()) errors.name = "Enter your name.";
  if (!values.email.trim()) errors.email = "Enter your email address.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim())) errors.email = "Check your email address, for example name@example.com.";
  if (!values.location.trim()) errors.location = "Enter where you are based.";
  if (!values.experience) errors.experience = "Choose your years of experience.";
  for (const key of ["linkedin", "portfolio"] as const) {
    if (values[key].trim() && !isWebLink(withProtocol(values[key]))) errors[key] = "Check this link, or leave it empty.";
  }
  if (useLink) {
    if (!values.resumeUrl.trim()) errors.resumeUrl = "Paste a link to your CV.";
    else if (!isWebLink(withProtocol(values.resumeUrl))) errors.resumeUrl = "Check this link. It should look like https://…";
  } else if (!file) errors.cv = "Add your CV.";
  if (values.message.trim().length < MESSAGE_MIN) errors.message = `Write at least ${MESSAGE_MIN} characters.`;
  return errors;
}

async function fileToBase64(file: File): Promise<string> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  return btoa(binary);
}

function readUtm() {
  const params = new URLSearchParams(window.location.search);
  return {
    utmSource: (params.get("utm_source") ?? "").slice(0, 60),
    utmMedium: (params.get("utm_medium") ?? "").slice(0, 60),
    utmCampaign: (params.get("utm_campaign") ?? "").slice(0, 80),
  };
}

// 16px text on phones stops iOS zooming in when a field is focused.
const controlClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-base text-dcg-ink transition placeholder:text-slate-500 focus:border-dcg-blue focus:outline-none focus:ring-2 focus:ring-dcg-blue/25 aria-[invalid=true]:border-red-600 aria-[invalid=true]:focus:ring-red-600/20 sm:text-sm";

function FieldRow({
  field, label, optional, hint, error, className, children,
}: {
  field: Field;
  label: string;
  optional?: boolean;
  hint?: ReactNode;
  error?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={fieldId(field)} className="block text-sm font-medium text-dcg-ink">
        {label}
        {optional ? <span className="font-normal text-dcg-slate"> (optional)</span> : null}
      </label>
      {children}
      {error || hint ? (
        <p id={`${fieldId(field)}-note`} className={cn("text-sm", error ? "text-red-700" : "text-dcg-slate")}>
          {error ?? hint}
        </p>
      ) : null}
    </div>
  );
}

/** Native select with an arrow that lines up with the other fields. */
function SelectShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative">
      {children}
      <ChevronDown aria-hidden className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-dcg-slate" />
    </div>
  );
}

/**
 * Application form for one role. Keep it mounted while closed: what the candidate typed lives here, so closing
 * the dialog by accident, or applying for a second role, does not lose their details.
 */
export default function ApplyDialog({
  job,
  open,
  onOpenChange,
}: {
  job: PublicJob | undefined;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [values, setValues] = useState<Values>(EMPTY);
  const [file, setFile] = useState<File | null>(null);
  const [useLink, setUseLink] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [requestId, setRequestId] = useState("");
  const [dragging, setDragging] = useState(false);
  const tokenRef = useRef("");
  const turnstileRef = useRef<TurnstileHandle>(null);
  const honeypotRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);
  const startedRef = useRef(false);
  const submitting = status === "submitting";
  const jobId = job?.id;

  useEffect(() => {
    if (!open) return;
    setStatus("idle");
    setErrors({});
    setFormError("");
  }, [open, jobId]);

  useEffect(() => {
    if (status === "submitted") successRef.current?.focus();
  }, [status]);

  if (!job) return null;

  const clearError = (field: Field) => {
    setErrors((prev) => ({ ...prev, [field]: undefined }));
    setFormError("");
  };

  const setValue = (field: keyof Values, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    clearError(field);
  };

  /** Check a field when the candidate leaves it, but do not nag about fields they have not filled in yet. */
  const onBlur = (field: keyof Values) => {
    if (!values[field].trim()) return;
    setErrors((prev) => ({ ...prev, [field]: validate(values, file, useLink)[field] }));
  };

  const control = (field: keyof Values, hasHint = false) => ({
    id: fieldId(field),
    name: field,
    value: values[field],
    onChange: (event: { currentTarget: { value: string } }) => setValue(field, event.currentTarget.value),
    onBlur: () => onBlur(field),
    "aria-invalid": Boolean(errors[field]),
    "aria-describedby": errors[field] || hasHint ? `${fieldId(field)}-note` : undefined,
    className: controlClass,
  });

  const chooseFile = (next: File | undefined) => {
    if (!next) return;
    const problem = checkFile(next);
    clearError("cv");
    if (problem) setErrors((prev) => ({ ...prev, cv: problem }));
    else setFile(next);
  };

  const onDrop = (event: DragEvent) => {
    event.preventDefault();
    setDragging(false);
    if (!submitting) chooseFile(event.dataTransfer.files[0]);
  };

  const switchCvMode = () => {
    setUseLink((prev) => !prev);
    setErrors((prev) => ({ ...prev, cv: undefined, resumeUrl: undefined }));
  };

  const showErrors = (next: Errors) => {
    setErrors(next);
    const first = FIELDS.find((field) => next[field]);
    // Wait for the fieldset to be enabled again: a disabled control cannot take focus.
    if (first) requestAnimationFrame(() => document.getElementById(fieldId(first))?.focus());
  };

  const fail = (message: string) => {
    collect("apply_error", { job: job.id });
    turnstileRef.current?.reset();
    setStatus("idle");
    setFormError(message);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    const found = validate(values, file, useLink);
    if (Object.values(found).some(Boolean)) {
      setFormError("Some details are missing or need a second look.");
      showErrors(found);
      return;
    }

    setErrors({});
    setFormError("");
    setStatus("submitting");

    // The security check normally finishes in the background; give it a moment instead of failing straight away.
    if (turnstileSiteKey) {
      for (let i = 0; i < 40 && !tokenRef.current; i++) await new Promise((resolve) => setTimeout(resolve, 250));
      if (!tokenRef.current) {
        setStatus("idle");
        setFormError("The security check has not finished. Complete it above, then submit again.");
        return;
      }
    }

    collect("apply_submit", { job: job.id });
    try {
      const response = await fetch("/api/careers/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          jobId: job.id,
          linkedin: withProtocol(values.linkedin),
          portfolio: withProtocol(values.portfolio),
          resumeUrl: useLink ? withProtocol(values.resumeUrl) : "",
          ...(!useLink && file ? { cv: { name: file.name.slice(-200), data: await fileToBase64(file) } } : {}),
          turnstileToken: tokenRef.current,
          website: honeypotRef.current?.value ?? "",
          ...readUtm(),
        }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        fail(data?.error || "We could not submit your application. Please try again.");
        const rejected: Errors = {};
        for (const field of FIELDS) if (data?.fields?.includes(field)) rejected[field] = "Please check this.";
        showErrors(rejected);
        return;
      }
      collect("apply_success", { job: job.id });
      setRequestId(typeof data?.requestId === "string" ? data.requestId : "");
      setStatus("submitted");
      // Contact details and CV stay for a second application; the answer is specific to this role.
      setValues((prev) => ({ ...prev, message: "" }));
    } catch {
      fail("We could not reach the server. Your details are still here, so please try again.");
    }
  };

  const remaining = MESSAGE_MIN - values.message.trim().length;

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (submitting) return;
        if (!next) tokenRef.current = "";
        onOpenChange(next);
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[70] bg-black/60 data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none" />
        <Dialog.Content
          onOpenAutoFocus={(event) => {
            // Focus the panel rather than the first field, so phones do not open the keyboard over the form.
            event.preventDefault();
            (event.currentTarget as HTMLElement | null)?.focus();
          }}
          className="fixed inset-x-0 bottom-0 z-[70] flex h-[100dvh] flex-col overflow-hidden bg-white shadow-2xl focus:outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none sm:inset-0 sm:m-auto sm:h-fit sm:max-h-[min(92dvh,56rem)] sm:w-[calc(100%-2rem)] sm:max-w-2xl sm:rounded-2xl"
        >
          <header className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:px-8 sm:py-5">
            <div className="space-y-1">
              <Dialog.Title className="text-xl font-medium leading-snug text-dcg-ink">
                {status === "submitted" ? job.title : `Apply for ${job.title}`}
              </Dialog.Title>
              <Dialog.Description className="text-sm text-dcg-slate">
                {[job.location, job.employmentType].filter(Boolean).join(" · ")}
              </Dialog.Description>
            </div>
            <Dialog.Close
              disabled={submitting}
              aria-label="Close application form"
              className="-mr-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-dcg-slate transition hover:bg-slate-100 hover:text-dcg-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dcg-blue disabled:opacity-40"
            >
              <X aria-hidden className="h-5 w-5" />
            </Dialog.Close>
          </header>

          {status === "submitted" ? (
            <div className="flex-1 space-y-6 overflow-y-auto px-5 py-10 sm:px-8 sm:py-12">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-700 text-white">
                <Check aria-hidden className="h-6 w-6" />
              </span>
              <div className="space-y-2">
                <h3 ref={successRef} tabIndex={-1} className="text-2xl font-medium text-dcg-ink focus:outline-none">
                  Application sent
                </h3>
                <p className="max-w-prose text-dcg-slate">
                  Thank you, {values.name.trim()}. We read every application ourselves and typically respond within 5
                  business days, at <span className="break-words font-medium text-dcg-ink">{values.email.trim()}</span>.
                </p>
              </div>
              {requestId ? <p className="break-all text-sm text-dcg-slate">Reference: {requestId}</p> : null}
              <Button type="button" variant="secondary" size="lg" onClick={() => onOpenChange(false)}>
                Back to open roles
              </Button>
            </div>
          ) : (
            <form
              noValidate
              onSubmit={submit}
              onChangeCapture={() => {
                if (startedRef.current) return;
                startedRef.current = true;
                collect("apply_start", { job: job.id });
              }}
              aria-busy={submitting}
              className="flex min-h-0 flex-1 flex-col"
            >
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-6 sm:px-8">
                <fieldset disabled={submitting} className="min-w-0 space-y-8 disabled:opacity-60">
                  <section className="space-y-4">
                    <h3 className="text-base font-medium text-dcg-ink">About you</h3>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <FieldRow field="name" label="Full name" error={errors.name}>
                        <input {...control("name")} required autoComplete="name" maxLength={120} />
                      </FieldRow>
                      <FieldRow field="email" label="Email" error={errors.email}>
                        <input {...control("email")} required type="email" autoComplete="email" maxLength={200} />
                      </FieldRow>
                      <FieldRow field="location" label="Where are you based?" error={errors.location}>
                        <input {...control("location")} required maxLength={120} placeholder="City, country" />
                      </FieldRow>
                      <FieldRow field="experience" label="Years of experience" error={errors.experience}>
                        <SelectShell>
                          <select {...control("experience")} required className={cn(controlClass, "appearance-none pr-10")}>
                            <option value="" disabled>Choose one</option>
                            {EXPERIENCE.map((option) => <option key={option}>{option}</option>)}
                          </select>
                        </SelectShell>
                      </FieldRow>
                      <FieldRow field="noticePeriod" label="When could you start?" optional className="sm:col-span-2">
                        <SelectShell>
                          <select {...control("noticePeriod")} className={cn(controlClass, "appearance-none pr-10")}>
                            <option value="">Choose one</option>
                            {NOTICE.map((option) => <option key={option}>{option}</option>)}
                          </select>
                        </SelectShell>
                      </FieldRow>
                    </div>
                  </section>

                  <section className="space-y-4">
                    <h3 className="text-base font-medium text-dcg-ink">Your work</h3>
                    {useLink ? (
                      <FieldRow field="resumeUrl" label="Link to your CV" error={errors.resumeUrl} hint="Make sure anyone with the link can open it.">
                        <input {...control("resumeUrl", true)} required inputMode="url" autoCapitalize="none" maxLength={490} placeholder="drive.google.com/…" />
                      </FieldRow>
                    ) : (
                      <FieldRow field="cv" label="CV" error={errors.cv}>
                        <div
                          onDragOver={(event) => {
                            event.preventDefault();
                            setDragging(true);
                          }}
                          onDragLeave={() => setDragging(false)}
                          onDrop={onDrop}
                          className={cn(
                            "relative rounded-lg border border-dashed border-slate-300 transition focus-within:border-dcg-blue focus-within:ring-2 focus-within:ring-dcg-blue/25",
                            file ? "border-solid" : "hover:border-slate-500",
                            errors.cv && "border-red-600",
                            dragging && "border-dcg-blue bg-slate-50",
                          )}
                        >
                          <input
                            ref={fileInputRef}
                            id={fieldId("cv")}
                            type="file"
                            accept={CV_ACCEPT}
                            aria-invalid={Boolean(errors.cv)}
                            aria-describedby={errors.cv ? `${fieldId("cv")}-note` : undefined}
                            onChange={(event) => {
                              chooseFile(event.currentTarget.files?.[0]);
                              // Lets the same file be picked again after removing it.
                              event.currentTarget.value = "";
                            }}
                            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                          />
                          {file ? (
                            <div className="flex items-center gap-3 p-3.5">
                              <FileText aria-hidden className="h-5 w-5 shrink-0 text-dcg-slate" />
                              <div className="min-w-0 flex-1" aria-live="polite">
                                <p className="truncate text-sm font-medium text-dcg-ink">{file.name}</p>
                                <p className="text-sm text-dcg-slate">{Math.max(1, Math.round(file.size / 1024))} KB. Click to replace.</p>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  setFile(null);
                                  fileInputRef.current?.focus();
                                }}
                                className="relative z-10 min-h-11 rounded-md px-3 text-sm font-medium text-dcg-slate transition hover:bg-slate-100 hover:text-dcg-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dcg-blue"
                              >
                                Remove
                              </button>
                            </div>
                          ) : (
                            <div className="flex flex-col items-center gap-1 px-4 py-7 text-center">
                              <Upload aria-hidden className="mb-1 h-5 w-5 text-dcg-slate" />
                              <p className="text-sm font-medium text-dcg-ink">
                                Choose a file<span className="hidden sm:inline"> or drop it here</span>
                              </p>
                              <p className="text-sm text-dcg-slate">PDF or DOCX, up to {MAX_KB} KB</p>
                            </div>
                          )}
                        </div>
                      </FieldRow>
                    )}
                    <button
                      type="button"
                      onClick={switchCvMode}
                      className="!mt-1 min-h-11 rounded text-sm font-medium text-dcg-ink underline decoration-slate-400 underline-offset-4 transition hover:decoration-dcg-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dcg-blue"
                    >
                      {useLink ? "Upload a file instead" : "Share a link instead"}
                    </button>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <FieldRow field="linkedin" label="LinkedIn" optional error={errors.linkedin}>
                        <input {...control("linkedin")} inputMode="url" autoCapitalize="none" maxLength={490} placeholder="linkedin.com/in/your-name" />
                      </FieldRow>
                      <FieldRow field="portfolio" label="Portfolio or GitHub" optional error={errors.portfolio}>
                        <input {...control("portfolio")} inputMode="url" autoCapitalize="none" maxLength={490} placeholder="github.com/your-name" />
                      </FieldRow>
                    </div>
                  </section>

                  <FieldRow
                    field="message"
                    label="Why is this role a good fit for you?"
                    error={errors.message}
                    hint={remaining > 0 ? `A few sentences is plenty. ${remaining} more character${remaining === 1 ? "" : "s"} needed.` : "A few sentences is plenty."}
                  >
                    <textarea
                      {...control("message", true)}
                      required
                      rows={5}
                      maxLength={5000}
                      placeholder="Tell us about one or two relevant projects and what you did on them."
                      className={cn(controlClass, "block min-h-32 resize-y")}
                    />
                  </FieldRow>

                  <div aria-hidden="true" className="hidden">
                    <label htmlFor="apply-website">Website</label>
                    <input ref={honeypotRef} id="apply-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
                  </div>
                </fieldset>

                <div className="mt-6">
                  <TurnstileWidget
                    ref={turnstileRef}
                    onToken={(token) => {
                      tokenRef.current = token;
                    }}
                  />
                </div>
              </div>

              <footer className="border-t border-slate-200 bg-white px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 sm:px-8">
                <p role="alert" className={cn("text-sm text-red-700", formError ? "mb-3" : "sr-only")}>{formError}</p>
                <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-dcg-slate">
                    See how we handle your data in our{" "}
                    <a href="/privacy-policy" target="_blank" className="underline underline-offset-4 hover:text-dcg-ink">
                      privacy policy
                    </a>
                    .
                  </p>
                  <Button type="submit" size="lg" disabled={submitting} className="w-full shrink-0 sm:w-auto">
                    {submitting ? <Loader2 aria-hidden className="animate-spin" /> : null}
                    {submitting ? "Sending…" : "Send application"}
                  </Button>
                </div>
              </footer>
            </form>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
