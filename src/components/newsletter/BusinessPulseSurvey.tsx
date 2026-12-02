import { useState, useRef } from "react";
import { Link } from "@tanstack/react-router";
import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import type { NewsletterSection } from "@/data/newsletterInaugural";
import { submitNewsletterSurvey } from "@/lib/newsletter.server";
import { trackEvent } from "@/lib/trackEvent";
import { cn } from "@/lib/utils";

interface BusinessPulseSurveyProps {
  issueId: string;
  section: NewsletterSection;
}

const MAX_COMMENT_LENGTH = 1000;

export function BusinessPulseSurvey({ issueId, section }: BusinessPulseSurveyProps) {
  const config = section.surveyConfig;
  const [selectedOptionId, setSelectedOptionId] = useState<string>("");
  const [ownerComment, setOwnerComment] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");

  // Idempotent submission ID per attempt so double-clicks / retries don't create duplicates
  const submissionIdRef = useRef<string>(
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `sub-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
  );

  if (!config) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || isSubmitted) return;

    if (!selectedOptionId) {
      setErrorMessage(
        "Please select one option in The Business Pulse before submitting.",
      );
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const res = await submitNewsletterSurvey({
        data: {
          submissionId: submissionIdRef.current,
          editionId: issueId,
          pollOptionId: selectedOptionId,
          ownerComment: ownerComment.slice(0, MAX_COMMENT_LENGTH),
        },
      });

      if (res?.success) {
        setIsSubmitted(true);
        // Track engagement in GA4/GTM without collecting free-text or PII
        trackEvent("newsletter_survey_submit", {
          issue_id: issueId,
          poll_option_id: selectedOptionId,
        });
      } else {
        setErrorMessage(
          res?.error || "We could not submit your response. Please try again.",
        );
      }
    } catch {
      setErrorMessage("Network error while submitting. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mt-6">
      {isSubmitted ? (
        <div
          role="status"
          aria-live="polite"
          className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-8 text-center shadow-sm"
        >
          <CheckCircle2
            className="mx-auto size-10 text-emerald-600"
            aria-hidden="true"
          />
          <h3 className="mt-3 font-newsletter-display text-2xl font-bold text-[#0f172a]">
            {config.confirmationText}
          </h3>
          <p className="mt-2 text-sm text-[#334155] max-w-lg mx-auto">
            Your anonymous response has been recorded to help shape upcoming editions of{" "}
            <span className="italic">Mind Your Business</span>.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          {/* Two cards side-by-side on desktop, stacked on mobile */}
          <div className="grid gap-5 lg:grid-cols-12">
            {/* Left Card: The Business Pulse (Required Single-Choice Poll) */}
            <div className="lg:col-span-7 rounded-2xl border border-[#cbd5e1] bg-white p-6 shadow-sm">
              <h3 className="font-newsletter-display text-xl font-bold text-[#0f172a]">
                {config.pollTitle}
              </h3>
              <fieldset className="mt-2" disabled={isSubmitting}>
                <legend className="text-sm font-semibold text-[#1e293b] leading-snug">
                  {config.pollPrompt}{" "}
                  <span className="text-[#375896]" aria-hidden="true">
                    *
                  </span>
                </legend>

                <div className="mt-4 space-y-2.5" role="radiogroup" aria-required="true">
                  {config.pollOptions.map((option) => {
                    const checked = selectedOptionId === option.id;
                    return (
                      <label
                        key={option.id}
                        className={cn(
                          "flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm transition-all",
                          checked
                            ? "border-[#375896] bg-[#375896]/5 ring-1 ring-[#375896]"
                            : "border-[#cbd5e1] bg-white hover:border-[#375896]/60",
                        )}
                      >
                        <input
                          type="radio"
                          name={`business-pulse-${issueId}`}
                          value={option.id}
                          checked={checked}
                          onChange={() => {
                            setSelectedOptionId(option.id);
                            if (errorMessage) setErrorMessage("");
                          }}
                          className="size-4 accent-[#375896]"
                        />
                        <span className="text-[#0f172a] font-medium">
                          {option.label}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            </div>

            {/* Right Card: The Owner's Corner (Optional Free-Text) */}
            <div className="lg:col-span-5 rounded-2xl border border-[#cbd5e1] bg-white p-6 shadow-sm flex flex-col">
              <h3 className="font-newsletter-display text-xl font-bold text-[#0f172a]">
                {config.cornerTitle}
              </h3>
              <label
                htmlFor={`owners-corner-${issueId}`}
                className="mt-2 text-sm font-semibold text-[#1e293b] leading-snug"
              >
                {config.cornerPrompt}
              </label>
              <textarea
                id={`owners-corner-${issueId}`}
                value={ownerComment}
                onChange={(e) =>
                  setOwnerComment(e.target.value.slice(0, MAX_COMMENT_LENGTH))
                }
                maxLength={MAX_COMMENT_LENGTH}
                disabled={isSubmitting}
                rows={5}
                placeholder={config.cornerPlaceholder}
                className="mt-4 w-full flex-1 resize-y rounded-xl border border-[#cbd5e1] bg-white p-3.5 text-sm text-[#0f172a] placeholder:text-[#64748b] focus:border-[#375896] focus:outline-none focus:ring-2 focus:ring-[#375896]/20"
              />
              <div className="mt-2 flex items-center justify-between text-xs text-[#64748b]">
                <span>Optional response</span>
                <span>
                  {ownerComment.length} / {MAX_COMMENT_LENGTH}
                </span>
              </div>
            </div>
          </div>

          {/* Validation / Error Banner */}
          {errorMessage && (
            <div
              role="alert"
              className="mt-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
            >
              <AlertCircle className="size-4 shrink-0 text-rose-600" aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Centered CTA & Privacy Notice */}
          <div className="mt-7 text-center">
            <h4 className="font-newsletter-display text-xl sm:text-2xl font-bold text-[#375896]">
              {config.ctaHeading}
            </h4>
            <p className="mt-1.5 text-sm text-[#475569] max-w-xl mx-auto">
              {config.ctaSubtext}
            </p>

            <div className="mt-5">
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#375896] px-8 py-3.5 text-xs sm:text-sm font-bold uppercase tracking-wider text-white shadow-sm transition-all hover:bg-[#2c477a] focus:outline-none focus:ring-2 focus:ring-[#375896] focus:ring-offset-2 disabled:opacity-60"
              >
                {isSubmitting && (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                )}
                {isSubmitting ? "Submitting..." : config.ctaButtonText}
              </button>
            </div>

            <p className="mt-3 text-xs text-[#475569] max-w-xl mx-auto leading-relaxed">
              {config.privacyNotice}{" "}
              <Link
                to={config.privacyLinkUrl || "/privacy-policy"}
                className="font-semibold text-[#375896] underline underline-offset-2 hover:text-[#2c477a]"
              >
                {config.privacyLinkText || "Privacy Policy"}
              </Link>
              .
            </p>
          </div>
        </form>
      )}

      {/* Next Edition Callout */}
      <div className="mt-7 border-l-4 border-[#375896] bg-[#f1f5f9] px-5 py-4 rounded-r-lg">
        <p className="text-sm text-[#334155] leading-relaxed">
          <strong className="text-[#0f172a]">{config.nextEditionCalloutTitle}</strong>{" "}
          {config.nextEditionCalloutText}
        </p>
      </div>
    </div>
  );
}
