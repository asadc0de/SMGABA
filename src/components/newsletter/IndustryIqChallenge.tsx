import { useState, useEffect, useMemo } from "react";
import { CheckCircle2, XCircle, ExternalLink, RotateCcw, ChevronDown } from "lucide-react";
import type { NewsletterQuizQuestion, NewsletterSection } from "@/data/newsletterInaugural";
import { trackEvent } from "@/lib/trackEvent";
import { cn } from "@/lib/utils";

interface IndustryIqChallengeProps {
  issueId: string;
  section: NewsletterSection;
  questions: NewsletterQuizQuestion[];
}

export function IndustryIqChallenge({
  issueId,
  section,
  questions,
}: IndustryIqChallengeProps) {
  const enabledQuestions = useMemo(
    () => questions.filter((q) => q.enabled !== false),
    [questions],
  );

  const defaultQuestion = useMemo(() => {
    const targetLabel = section.quizConfig?.defaultIndustryLabel?.toLowerCase() || "";
    return (
      enabledQuestions.find((q) => q.industry_label.toLowerCase() === targetLabel) ||
      enabledQuestions[0] ||
      null
    );
  }, [enabledQuestions, section.quizConfig?.defaultIndustryLabel]);

  const [selectedQuestionId, setSelectedQuestionId] = useState<string>(
    defaultQuestion?.id || "",
  );
  const [selectedChoiceId, setSelectedChoiceId] = useState<string>("");
  const [isRevealed, setIsRevealed] = useState<boolean>(false);

  // Sync default if questions list changes
  useEffect(() => {
    if (!enabledQuestions.some((q) => q.id === selectedQuestionId)) {
      setSelectedQuestionId(defaultQuestion?.id || "");
      setSelectedChoiceId("");
      setIsRevealed(false);
    }
  }, [enabledQuestions, defaultQuestion, selectedQuestionId]);

  const activeQuestion = useMemo(
    () => enabledQuestions.find((q) => q.id === selectedQuestionId) || defaultQuestion,
    [enabledQuestions, selectedQuestionId, defaultQuestion],
  );

  const handleIndustryChange = (newId: string) => {
    setSelectedQuestionId(newId);
    setSelectedChoiceId("");
    setIsRevealed(false);
  };

  const handleReveal = () => {
    if (!activeQuestion || !selectedChoiceId) return;
    setIsRevealed(true);
    trackEvent("newsletter_quiz_reveal", {
      issue_id: issueId,
      industry: activeQuestion.industry_label,
      is_correct: selectedChoiceId === activeQuestion.correct_choice_id,
    });
  };

  const handleRetryOrNext = () => {
    setSelectedChoiceId("");
    setIsRevealed(false);
    // Focus industry selector for easy switching
    const el = document.getElementById("industry-iq-select");
    if (el) el.focus();
  };

  if (!activeQuestion) {
    return null;
  }

  const isCorrect = selectedChoiceId === activeQuestion.correct_choice_id;
  const correctChoice = activeQuestion.choices.find(
    (c) => c.id === activeQuestion.correct_choice_id,
  );

  return (
    <div className="mt-6">
      <div className="rounded-2xl border border-[#cbd5e1] bg-white p-6 sm:p-8 shadow-sm">
        {/* Industry Selector */}
        <div className="mb-6">
          <label
            htmlFor="industry-iq-select"
            className="block text-xs font-bold uppercase tracking-widest text-[#334155] mb-2"
          >
            {section.quizConfig?.selectLabel || "Select an industry"}
          </label>
          <div className="relative">
            <select
              id="industry-iq-select"
              value={activeQuestion.id}
              onChange={(e) => handleIndustryChange(e.target.value)}
              className="w-full appearance-none rounded-xl border border-[#cbd5e1] bg-white px-4 py-3 pr-10 text-sm sm:text-base font-medium text-[#0f172a] transition-colors focus:border-[#375896] focus:outline-none focus:ring-2 focus:ring-[#375896]/20"
            >
              {enabledQuestions.map((q) => (
                <option key={q.id} value={q.id}>
                  {q.industry_label}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 size-5 text-[#475569]"
              aria-hidden="true"
            />
          </div>
        </div>

        {/* Question */}
        <fieldset disabled={isRevealed}>
          <legend className="font-newsletter-display text-lg sm:text-xl font-bold text-[#0f172a] leading-snug">
            {activeQuestion.question}
          </legend>
          <p className="mt-1.5 text-xs sm:text-sm text-[#64748b]">
            {section.quizConfig?.instructionText ||
              "Choose an answer, then reveal the sourced comparison."}
          </p>

          {/* Radio Choices */}
          <div className="mt-4 space-y-2.5" role="radiogroup" aria-label="Quiz answer choices">
            {activeQuestion.choices.map((choice) => {
              const isSelected = selectedChoiceId === choice.id;
              const isThisCorrect = choice.id === activeQuestion.correct_choice_id;

              let borderClass = "border-[#cbd5e1] bg-white hover:border-[#375896]/60";
              if (isRevealed) {
                if (isThisCorrect) {
                  borderClass = "border-emerald-600 bg-emerald-50/70";
                } else if (isSelected && !isThisCorrect) {
                  borderClass = "border-rose-500 bg-rose-50/70";
                } else {
                  borderClass = "border-[#e2e8f0] bg-slate-50/50 opacity-75";
                }
              } else if (isSelected) {
                borderClass = "border-[#375896] bg-[#375896]/5 ring-1 ring-[#375896]";
              }

              return (
                <label
                  key={choice.id}
                  className={cn(
                    "flex cursor-pointer items-center gap-3.5 rounded-xl border px-4 py-3.5 text-sm sm:text-base transition-all",
                    isRevealed && "cursor-default",
                    borderClass,
                  )}
                >
                  <input
                    type="radio"
                    name={`iq-choice-${activeQuestion.id}`}
                    value={choice.id}
                    checked={isSelected}
                    onChange={() => setSelectedChoiceId(choice.id)}
                    className="size-4 accent-[#375896] focus:ring-[#375896]"
                  />
                  <span className="font-semibold text-[#375896] w-5 shrink-0">
                    {choice.id}.
                  </span>
                  <span className="font-medium text-[#0f172a] flex-1">{choice.text}</span>
                  {isRevealed && isThisCorrect && (
                    <CheckCircle2 className="size-5 text-emerald-600 shrink-0" aria-hidden="true" />
                  )}
                  {isRevealed && isSelected && !isThisCorrect && (
                    <XCircle className="size-5 text-rose-600 shrink-0" aria-hidden="true" />
                  )}
                </label>
              );
            })}
          </div>
        </fieldset>

        {/* Action Buttons */}
        <div className="mt-5 flex flex-wrap items-center gap-3">
          {!isRevealed ? (
            <button
              type="button"
              onClick={handleReveal}
              disabled={!selectedChoiceId}
              className="inline-flex items-center justify-center rounded-full bg-[#375896] px-6 py-2.5 text-xs sm:text-sm font-bold uppercase tracking-wider text-white transition-all hover:bg-[#2c477a] focus:outline-none focus:ring-2 focus:ring-[#375896] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-45"
            >
              {section.quizConfig?.revealButtonText || "Reveal answer"}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleRetryOrNext}
              className="inline-flex items-center gap-2 rounded-full border border-[#375896] bg-white px-5 py-2.5 text-xs sm:text-sm font-bold uppercase tracking-wider text-[#375896] transition-all hover:bg-[#375896]/5 focus:outline-none focus:ring-2 focus:ring-[#375896] focus:ring-offset-2"
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              {section.quizConfig?.retryButtonText || "Try another industry"}
            </button>
          )}
        </div>

        {/* Revealed Feedback & Sourced Context */}
        <div aria-live="polite" className="mt-5">
          {isRevealed && (
            <div
              className={cn(
                "rounded-xl border-l-4 p-4 sm:p-5",
                isCorrect
                  ? "border-l-emerald-600 bg-emerald-50/60 border border-emerald-200"
                  : "border-l-[#375896] bg-[#f8fafc] border border-[#e2e8f0]",
              )}
            >
              <div className="flex items-center gap-2">
                {isCorrect ? (
                  <CheckCircle2 className="size-5 text-emerald-600 shrink-0" aria-hidden="true" />
                ) : (
                  <XCircle className="size-5 text-rose-600 shrink-0" aria-hidden="true" />
                )}
                <p className="text-sm sm:text-base font-bold text-[#0f172a]">
                  {isCorrect
                    ? `Correct — ${correctChoice?.id}. ${correctChoice?.text}`
                    : `Not quite — the sourced figure is ${correctChoice?.id}. ${correctChoice?.text}`}
                </p>
              </div>

              <p className="mt-2 text-sm text-[#334155] leading-relaxed">
                {activeQuestion.explanation}
              </p>

              {(activeQuestion.metric_definition ||
                activeQuestion.population_geography ||
                activeQuestion.observation_year) && (
                <dl className="mt-3 grid gap-2 border-t border-slate-200/80 pt-3 text-xs text-[#475569] sm:grid-cols-3">
                  {activeQuestion.metric_definition && (
                    <div>
                      <dt className="font-semibold text-[#1e293b]">Metric</dt>
                      <dd>{activeQuestion.metric_definition}</dd>
                    </div>
                  )}
                  {activeQuestion.population_geography && (
                    <div>
                      <dt className="font-semibold text-[#1e293b]">Population / Scope</dt>
                      <dd>{activeQuestion.population_geography}</dd>
                    </div>
                  )}
                  {activeQuestion.observation_year && (
                    <div>
                      <dt className="font-semibold text-[#1e293b]">Observation Period</dt>
                      <dd>{activeQuestion.observation_year}</dd>
                    </div>
                  )}
                </dl>
              )}

              <div className="mt-3 pt-2 border-t border-slate-200/80">
                <a
                  href={activeQuestion.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#375896] hover:underline"
                >
                  <span>Source: {activeQuestion.source_title}</span>
                  <ExternalLink className="size-3.5 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Benchmark Caution */}
      {section.cautionNote && (
        <p className="mt-4 text-xs sm:text-sm text-[#475569] leading-relaxed">
          {section.cautionNote}
        </p>
      )}
    </div>
  );
}
