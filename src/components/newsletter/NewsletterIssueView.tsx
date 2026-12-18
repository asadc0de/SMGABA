import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowDown,
  Calendar,
  ExternalLink,
  List,
  Video,
  Users,
  CheckCircle2,
  Printer,
  Sparkles,
  Download,
} from "lucide-react";
import type {
  NewsletterEdition,
  NewsletterQuizQuestion,
  NewsletterSection,
} from "@/data/newsletterInaugural";
import { IndustryIqChallenge } from "./IndustryIqChallenge";
import { BusinessPulseSurvey } from "./BusinessPulseSurvey";
import { trackEvent } from "@/lib/trackEvent";
import { cn } from "@/lib/utils";

interface NewsletterIssueViewProps {
  edition: NewsletterEdition;
  questions: NewsletterQuizQuestion[];
  isPreview?: boolean;
}

function TakeawayBox({
  title,
  text,
}: {
  title: string;
  text: string;
}) {
  return (
    <div className="mt-10 rounded-2xl border border-[#375896]/20 bg-gradient-to-r from-[#122344] to-[#264378] p-6 sm:p-8 text-white shadow-md">
      <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-blue-200">
        <Sparkles className="size-3.5 text-[#e5be73]" aria-hidden="true" />
        <span>{title}</span>
      </div>
      <p className="mt-2.5 text-sm sm:text-base text-blue-50/95 leading-relaxed font-normal">
        {text}
      </p>
    </div>
  );
}

function CalloutBox({
  title,
  text,
  onAltBg = false,
}: {
  title?: string | undefined;
  text: string;
  onAltBg?: boolean;
}) {
  return (
    <div
      className={cn(
        "mt-8 border-l-4 border-[#375896] px-6 py-5 rounded-r-2xl",
        onAltBg
          ? "bg-white border-y border-r border-slate-200/80 shadow-xs"
          : "bg-[#f4f7fb]",
      )}
    >
      <p className="text-sm sm:text-[15px] text-[#334155] leading-relaxed">
        {title && <strong className="text-[#0f172a] font-bold">{title} </strong>}
        {text}
      </p>
    </div>
  );
}

function SectionHeader({ section }: { section: NewsletterSection }) {
  const parts = section.numberLabel.split("/");
  const numPart = parts[0]?.trim();
  const labelPart = parts[1]?.trim();

  return (
    <header className="max-w-3xl">
      <div className="flex items-center gap-3">
        <span className="inline-flex items-center justify-center rounded-md bg-[#375896] px-2.5 py-1 text-[11px] font-bold tracking-widest text-white">
          {numPart}
        </span>
        {labelPart && (
          <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#375896]">
            {labelPart}
          </span>
        )}
      </div>
      <h2 className="mt-4 font-newsletter-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold text-[#0f172a] leading-[1.12] tracking-tight">
        {section.heading}
      </h2>
      <div className="mt-4 h-1 w-16 rounded-full bg-gradient-to-r from-[#375896] to-[#d4a853]" aria-hidden="true" />
    </header>
  );
}

function renderSectionBody(
  section: NewsletterSection,
  edition: NewsletterEdition,
  questions: NewsletterQuizQuestion[],
  isAltBg: boolean,
) {
  switch (section.type) {
    case "editorial_intro":
      return (
        <div className="mt-10 grid gap-10 lg:grid-cols-12 items-start">
          <div className="lg:col-span-7 space-y-5">
            {section.subheading && (
              <p className="text-lg sm:text-xl font-bold text-[#0f172a] leading-snug">
                {section.subheading}
              </p>
            )}
            {section.introParagraphs?.map((p, i) => (
              <p
                key={i}
                className={cn(
                  "text-base text-[#334155] leading-[1.8]",
                  i === 0 && "text-[#1e293b]",
                )}
              >
                {p}
              </p>
            ))}
          </div>

          {section.sidebarBox && (
            <aside className="lg:col-span-5 rounded-3xl bg-gradient-to-br from-[#122344] via-[#1d3563] to-[#294780] p-8 sm:p-9 text-white shadow-xl">
              {section.sidebarBox.eyebrow && (
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#e5be73]">
                  {section.sidebarBox.eyebrow}
                </p>
              )}
              <h3 className="mt-3 whitespace-pre-line font-newsletter-display text-2xl sm:text-3xl font-bold text-white leading-snug">
                {section.sidebarBox.heading}
              </h3>
              <div className="mt-4 h-px w-14 bg-white/25" aria-hidden="true" />
              <div className="mt-5 space-y-3.5">
                {section.sidebarBox.paragraphs?.map((p, i) => (
                  <p key={i} className="text-sm sm:text-[15px] text-blue-100/95 leading-relaxed">
                    {p}
                  </p>
                ))}
              </div>
            </aside>
          )}

          {section.callout && (
            <div className="lg:col-span-12">
              <CalloutBox
                title={section.callout.title}
                text={section.callout.text}
                onAltBg={isAltBg}
              />
            </div>
          )}
        </div>
      );

    case "trends_kpi":
      return (
        <div className="mt-8">
          <div className="max-w-3xl space-y-4">
            {section.introParagraphs?.map((p, i) => (
              <p key={i} className="text-base text-[#334155] leading-[1.8]">
                {p}
              </p>
            ))}
          </div>

          {section.cards && section.cards.length > 0 && (
            <div className="mt-10 grid gap-6 sm:grid-cols-3">
              {section.cards.map((card) => (
                <div
                  key={card.id}
                  className="group relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-7 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#375896] to-[#5a7ec2]" />
                  {card.badge && (
                    <p className="font-newsletter-display text-4xl sm:text-5xl font-bold text-[#375896]">
                      {card.badge}
                    </p>
                  )}
                  <h3 className="mt-3 text-base font-bold text-[#0f172a]">{card.title}</h3>
                  <p className="mt-1.5 text-sm text-[#475569] leading-relaxed">
                    {card.description}
                  </p>
                </div>
              ))}
            </div>
          )}

          <div className="mt-10 max-w-4xl space-y-4">
            {section.bodyParagraphs?.map((p, i) => (
              <p key={i} className="text-base text-[#334155] leading-[1.8]">
                {p}
              </p>
            ))}
          </div>

          {section.takeaway && (
            <TakeawayBox title={section.takeaway.title} text={section.takeaway.text} />
          )}

          {section.sources && section.sources.length > 0 && (
            <div className="mt-5 text-xs sm:text-sm text-[#64748b]">
              Source:{" "}
              {section.sources.map((src, idx) => (
                <span key={src.url}>
                  {idx > 0 && " · "}
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline hover:text-[#375896]"
                  >
                    {src.label}
                  </a>
                </span>
              ))}
            </div>
          )}
        </div>
      );

    case "tax_watch":
      return (
        <div className="mt-8">
          <div className="max-w-3xl space-y-4">
            {section.introParagraphs?.map((p, i) => (
              <p key={i} className="text-base text-[#334155] leading-[1.8]">
                {p}
              </p>
            ))}
          </div>

          {section.subheading && (
            <h3 className="mt-10 font-newsletter-display text-2xl font-bold text-[#375896]">
              {section.subheading}
            </h3>
          )}

          <div className="mt-6 grid gap-8 lg:grid-cols-12 items-start">
            <div className="lg:col-span-7 space-y-5">
              {section.cards?.map((card) => (
                <div
                  key={card.id}
                  className="rounded-2xl border border-slate-200/80 bg-[#f8fafc] p-6 transition-shadow hover:shadow-sm"
                >
                  <h4 className="text-base font-bold text-[#0f172a]">
                    <span className="inline-flex size-6 items-center justify-center rounded-full bg-[#375896] text-xs font-bold text-white mr-2.5">
                      {card.badge?.replace(".", "")}
                    </span>
                    {card.title}
                  </h4>
                  <p className="mt-2 text-sm sm:text-[15px] text-[#334155] leading-relaxed pl-8.5">
                    {card.description}
                  </p>
                </div>
              ))}
            </div>

            {section.sidebarBox && (
              <aside className="lg:col-span-5 rounded-3xl bg-gradient-to-br from-[#122344] to-[#264378] p-7 sm:p-8 text-white shadow-xl">
                {section.sidebarBox.eyebrow && (
                  <span className="inline-block rounded-full bg-white/15 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#e5be73]">
                    {section.sidebarBox.eyebrow}
                  </span>
                )}
                <h4 className="mt-4 font-newsletter-display text-2xl sm:text-3xl font-bold text-white">
                  {section.sidebarBox.heading}
                </h4>
                {section.sidebarBox.paragraphs?.map((p, i) => (
                  <p key={i} className="mt-2 text-sm font-medium text-blue-100">
                    {p}
                  </p>
                ))}
                {section.sidebarBox.bullets && (
                  <ul className="mt-4 space-y-2.5 text-sm sm:text-[15px] text-blue-50">
                    {section.sidebarBox.bullets.map((b, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <CheckCircle2 className="size-4 text-[#e5be73] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </aside>
            )}
          </div>

          <div className="mt-8 max-w-4xl space-y-4">
            {section.bodyParagraphs?.map((p, i) => (
              <p key={i} className="text-base text-[#334155] leading-[1.8]">
                {p}
              </p>
            ))}
          </div>

          {section.takeaway && (
            <TakeawayBox title={section.takeaway.title} text={section.takeaway.text} />
          )}

          {section.sources && section.sources.length > 0 && (
            <div className="mt-5 text-xs sm:text-sm text-[#64748b]">
              Sources:{" "}
              {section.sources.map((src, idx) => (
                <span key={src.url}>
                  {idx > 0 && " · "}
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline hover:text-[#375896]"
                  >
                    {src.label}
                  </a>
                </span>
              ))}
            </div>
          )}
        </div>
      );

    case "advisory_table":
      return (
        <div className="mt-8">
          <div className="max-w-3xl space-y-4">
            {section.introParagraphs?.map((p, i) => (
              <p key={i} className="text-base text-[#334155] leading-[1.8]">
                {p}
              </p>
            ))}
          </div>

          <div className="mt-10 grid gap-8 lg:grid-cols-12 items-start">
            <div className="lg:col-span-7">
              {section.bulletHeading && (
                <h3 className="font-newsletter-display text-2xl font-bold text-[#375896]">
                  {section.bulletHeading}
                </h3>
              )}
              {section.bullets && (
                <ul className="mt-4 space-y-3 text-sm sm:text-base text-[#334155] leading-relaxed">
                  {section.bullets.map((b, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <span className="mt-2 size-2 rounded-full bg-[#375896] shrink-0" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}

              {section.deltaCards && (
                <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {section.deltaCards.map((dc, idx) => (
                    <div
                      key={idx}
                      className={cn(
                        "rounded-2xl border p-6 text-center shadow-sm",
                        dc.tone === "positive"
                          ? "border-emerald-200 bg-emerald-50/60"
                          : dc.tone === "negative"
                            ? "border-rose-200 bg-rose-50/60"
                            : "border-slate-200 bg-white",
                      )}
                    >
                      <p className="text-xs font-bold uppercase tracking-wider text-[#475569]">
                        {dc.label}
                      </p>
                      <p
                        className={cn(
                          "mt-2 font-newsletter-display text-4xl font-bold",
                          dc.tone === "positive"
                            ? "text-emerald-700"
                            : dc.tone === "negative"
                              ? "text-rose-700"
                              : "text-[#375896]",
                        )}
                      >
                        {dc.value}
                      </p>
                      <p className="mt-1.5 text-xs sm:text-sm font-medium text-[#475569]">
                        {dc.detail}
                      </p>
                    </div>
                  ))}
                </div>
              )}
              {section.deltaFootnote && (
                <p className="mt-3 text-xs italic text-[#64748b]">
                  {section.deltaFootnote}
                </p>
              )}
            </div>

            {section.sidebarBox && (
              <aside className="lg:col-span-5 rounded-3xl border border-slate-200 bg-white p-7 shadow-md">
                {section.sidebarBox.eyebrow && (
                  <p className="text-center text-xs font-bold uppercase tracking-[0.14em] text-[#375896]">
                    {section.sidebarBox.eyebrow}
                  </p>
                )}
                <h4 className="mt-1.5 text-center font-newsletter-display text-2xl font-bold text-[#0f172a]">
                  {section.sidebarBox.heading}
                </h4>
                {section.sidebarBox.tableIntro && (
                  <p className="mt-3 text-sm text-[#334155] leading-relaxed">
                    {section.sidebarBox.tableIntro}
                  </p>
                )}

                {section.sidebarBox.tableRows && (
                  <div className="mt-5 overflow-hidden rounded-xl border border-slate-200">
                    <table className="w-full border-collapse text-left text-sm">
                      <thead>
                        <tr className="bg-[#122344] text-white">
                          <th className="px-4 py-3 font-bold">Metric</th>
                          <th className="px-4 py-3 font-bold">Before</th>
                          <th className="px-4 py-3 font-bold">After</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {section.sidebarBox.tableRows.map((row) => (
                          <tr key={row.metric} className="bg-white">
                            <td className="px-4 py-3 font-semibold text-[#1e293b]">
                              {row.metric}
                            </td>
                            <td className="px-4 py-3 text-[#475569]">{row.before}</td>
                            <td className="px-4 py-3 font-bold text-[#375896] bg-[#f4f7fb]">
                              {row.after}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </aside>
            )}
          </div>

          <div className="mt-10 max-w-4xl space-y-4">
            {section.bodyParagraphs?.map((p, i) => (
              <p key={i} className="text-base text-[#334155] leading-[1.8]">
                {p}
              </p>
            ))}
          </div>

          {section.takeaway && (
            <TakeawayBox title={section.takeaway.title} text={section.takeaway.text} />
          )}
        </div>
      );

    case "tech_pillars":
      return (
        <div className="mt-8">
          <div className="max-w-3xl space-y-4">
            {section.introParagraphs?.map((p, i) => (
              <p key={i} className="text-base text-[#334155] leading-[1.8]">
                {p}
              </p>
            ))}
          </div>

          {section.cards && (
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {section.cards.map((card) => (
                <div
                  key={card.id}
                  className="rounded-2xl border border-slate-200/90 bg-[#f8fafc] p-7 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:bg-white hover:shadow-lg"
                >
                  {card.badge && (
                    <span className="inline-flex size-10 items-center justify-center rounded-xl bg-[#375896]/10 font-newsletter-display text-xl font-bold text-[#375896]">
                      {card.badge}
                    </span>
                  )}
                  <h3 className="mt-4 font-newsletter-display text-2xl font-bold text-[#0f172a]">
                    {card.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-[#334155] leading-relaxed">
                    {card.description}
                  </p>
                </div>
              ))}
            </div>
          )}

          {section.callout && (
            <CalloutBox
              title={section.callout.title}
              text={section.callout.text}
              onAltBg={isAltBg}
            />
          )}

          {section.subheading && (
            <h3 className="mt-10 font-newsletter-display text-2xl font-bold text-[#375896]">
              {section.subheading}
            </h3>
          )}
          <div className="mt-3 max-w-4xl space-y-4">
            {section.bodyParagraphs?.map((p, i) => (
              <p key={i} className="text-base text-[#334155] leading-[1.8]">
                {p}
              </p>
            ))}
          </div>

          {section.takeaway && (
            <TakeawayBox title={section.takeaway.title} text={section.takeaway.text} />
          )}
        </div>
      );

    case "monthly_scorecard":
    case "checklist":
      return (
        <div className="mt-8">
          {section.subheading && (
            <p className="text-sm font-semibold uppercase tracking-wider text-[#475569] mb-3">
              {section.subheading}
            </p>
          )}
          <div className="max-w-3xl space-y-4">
            {section.introParagraphs?.map((p, i) => (
              <p key={i} className="text-base text-[#334155] leading-[1.8]">
                {p}
              </p>
            ))}
          </div>

          {section.cards && (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {section.cards.map((card) => (
                <div
                  key={card.id}
                  className="rounded-2xl border border-slate-200/90 bg-white p-7 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-lg"
                >
                  {card.badge && (
                    <span className="inline-flex size-10 items-center justify-center rounded-xl bg-[#375896] font-newsletter-display text-lg font-bold text-white">
                      {card.badge}
                    </span>
                  )}
                  <h3 className="mt-4 font-newsletter-display text-xl font-bold text-[#0f172a] leading-snug">
                    {card.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-[#334155] leading-relaxed">
                    {card.description}
                  </p>
                </div>
              ))}
            </div>
          )}

          {section.bodyParagraphs && section.bodyParagraphs.length > 0 && (
            <div className="mt-10 max-w-4xl space-y-4">
              {section.bodyParagraphs.map((p, i) => (
                <p key={i} className="text-base text-[#334155] leading-[1.8]">
                  {p}
                </p>
              ))}
            </div>
          )}

          {section.takeaway && (
            <TakeawayBox title={section.takeaway.title} text={section.takeaway.text} />
          )}
        </div>
      );

    case "industry_iq":
      return (
        <div className="mt-8">
          <div className="max-w-3xl space-y-4">
            {section.introParagraphs?.map((p, i) => (
              <p key={i} className="text-base text-[#334155] leading-[1.8]">
                {p}
              </p>
            ))}
          </div>
          <IndustryIqChallenge
            issueId={edition.id}
            section={section}
            questions={questions}
          />
        </div>
      );

    case "business_pulse":
      return (
        <div className="mt-8">
          <div className="max-w-3xl space-y-4">
            {section.introParagraphs?.map((p, i) => (
              <p key={i} className="text-base text-[#334155] leading-[1.8]">
                {p}
              </p>
            ))}
          </div>
          <BusinessPulseSurvey issueId={edition.id} section={section} />
        </div>
      );

    case "events_community":
      return (
        <EventsCommunitySection
          section={section}
          editionId={edition.id}
          onAltBg={isAltBg}
        />
      );

    case "sources_notes":
      return (
        <div className="mt-8">
          {section.sourcesConfig && (
            <>
              <p className="text-sm sm:text-base text-[#334155]">
                {section.sourcesConfig.leadNote}
              </p>
              <dl className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {section.sourcesConfig.sourceEntries.map((entry, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-[#334155] leading-relaxed shadow-xs"
                  >
                    <dt className="font-bold text-[#0f172a]">{entry.category}</dt>
                    <dd className="mt-1.5">
                      {entry.text}
                      {entry.links && entry.links.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1.5">
                          {entry.links.map((l) => (
                            <a
                              key={l.url}
                              href={l.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[#375896] hover:underline"
                            >
                              {l.label}
                              <ExternalLink className="size-3" aria-hidden="true" />
                            </a>
                          ))}
                        </div>
                      )}
                    </dd>
                  </div>
                ))}
              </dl>

              <p className="mt-6 text-xs sm:text-sm text-[#475569]">
                {section.sourcesConfig.closingNote}
              </p>

              <div className="mt-8 border-l-4 border-[#375896] bg-white border-y border-r border-slate-200 px-6 py-5 rounded-r-2xl">
                <p className="text-xs font-bold uppercase tracking-wider text-[#375896]">
                  {section.sourcesConfig.disclaimerTitle}
                </p>
                <p className="mt-1.5 text-xs sm:text-sm text-[#334155] leading-relaxed">
                  {section.sourcesConfig.disclaimerText}
                </p>
              </div>
            </>
          )}
        </div>
      );

    case "custom_article":
      return (
        <div className="mt-8 space-y-6">
          {section.subheading && (
            <p className="text-lg font-bold text-[#0f172a] leading-snug max-w-3xl">
              {section.subheading}
            </p>
          )}

          {section.introParagraphs && section.introParagraphs.length > 0 && (
            <div className="max-w-4xl space-y-4">
              {section.introParagraphs.map((p, i) => (
                <p key={i} className="text-base text-[#334155] leading-[1.8]">
                  {p}
                </p>
              ))}
            </div>
          )}

          {section.bullets && section.bullets.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-[#f8fafc] p-6 sm:p-8 max-w-4xl">
              {section.bulletHeading && (
                <h3 className="font-newsletter-display text-xl sm:text-2xl font-bold text-[#375896] mb-4">
                  {section.bulletHeading}
                </h3>
              )}
              <ul className="space-y-3 text-sm sm:text-base text-[#334155] leading-relaxed">
                {section.bullets.map((b, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="mt-2 size-2 rounded-full bg-[#375896] shrink-0" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {section.bodyParagraphs && section.bodyParagraphs.length > 0 && (
            <div className="max-w-4xl space-y-4">
              {section.bodyParagraphs.map((p, i) => (
                <p key={i} className="text-base text-[#334155] leading-[1.8]">
                  {p}
                </p>
              ))}
            </div>
          )}

          {section.callout && section.callout.text && (
            <CalloutBox
              title={section.callout.title}
              text={section.callout.text}
              onAltBg={isAltBg}
            />
          )}

          {section.takeaway && section.takeaway.text && (
            <TakeawayBox title={section.takeaway.title} text={section.takeaway.text} />
          )}

          {section.ctaButton?.label && section.ctaButton?.url && (
            <div className="pt-2">
              <a
                href={section.ctaButton.url}
                target={section.ctaButton.url.startsWith("http") ? "_blank" : undefined}
                rel={
                  section.ctaButton.url.startsWith("http")
                    ? "noopener noreferrer"
                    : undefined
                }
                onClick={() =>
                  trackEvent("newsletter_cta_click", {
                    issue_id: edition.id,
                    cta_label: section.ctaButton?.label,
                    cta_destination: section.ctaButton?.url,
                  })
                }
                className="inline-flex items-center gap-2 rounded-full bg-[#375896] px-7 py-3.5 text-xs sm:text-sm font-bold uppercase tracking-wider text-white shadow-sm transition-all hover:bg-[#233b6c]"
              >
                <span>{section.ctaButton.label}</span>
                <ExternalLink className="size-4" aria-hidden="true" />
              </a>
            </div>
          )}

          {section.sources && section.sources.length > 0 && (
            <div className="pt-2 text-xs sm:text-sm text-[#64748b] flex flex-wrap gap-x-3 gap-y-1">
              <span className="font-semibold text-[#334155]">Sources:</span>
              {section.sources.map((src, idx) => (
                <span key={src.url + idx}>
                  {idx > 0 && " · "}
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline hover:text-[#375896]"
                  >
                    {src.label}
                  </a>
                </span>
              ))}
            </div>
          )}
        </div>
      );

    default:
      return null;
  }
}

function EventsCommunitySection({
  section,
  editionId,
  onAltBg,
}: {
  section: NewsletterSection;
  editionId: string;
  onAltBg: boolean;
}) {
  const cfg = section.eventsConfig;
  const [isExpired, setIsExpired] = useState(false);

  useEffect(() => {
    if (!cfg?.webinarExpiryIso) return;
    const expiryMs = new Date(cfg.webinarExpiryIso).getTime();
    if (!Number.isNaN(expiryMs)) {
      setIsExpired(Date.now() > expiryMs);
    }
  }, [cfg?.webinarExpiryIso]);

  if (!cfg) return null;

  const registrationHref =
    cfg.webinarRegistrationUrl || cfg.webinarFallbackUrl || "/events";

  return (
    <div className="mt-8">
      <div className="max-w-3xl space-y-4">
        {section.introParagraphs?.map((p, i) => (
          <p key={i} className="text-base text-[#334155] leading-[1.8]">
            {p}
          </p>
        ))}
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-between rounded-3xl border border-slate-200 bg-white overflow-hidden shadow-sm">
          {cfg.communityImageUrl && (
            <img
              src={cfg.communityImageUrl}
              alt={cfg.communityImageAlt || cfg.communityTitle}
              className="w-full h-64 sm:h-72 object-cover"
              loading="lazy"
            />
          )}
          <div className="p-7 flex-1">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#375896]">
              COMMUNITY IMPACT
            </span>
            <h3 className="mt-2 font-newsletter-display text-2xl font-bold text-[#0f172a]">
              {cfg.communityTitle}
            </h3>
            <p className="mt-2.5 text-sm sm:text-[15px] text-[#334155] leading-relaxed">
              {cfg.communityText}
            </p>
          </div>
        </div>

        <div className="lg:col-span-6 flex flex-col justify-between rounded-3xl border border-slate-200 bg-white overflow-hidden shadow-md">
          <div className="bg-gradient-to-r from-[#122344] to-[#375896] px-7 py-5 text-white flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#e5be73]">
              <Video className="size-4" aria-hidden="true" />
              {cfg.webinarEyebrow}
            </span>
            {cfg.webinarPartnerLabel && (
              <span className="text-[11px] font-bold uppercase tracking-wider text-blue-100">
                {cfg.webinarPartnerLabel}
              </span>
            )}
          </div>

          <div className="p-7 sm:p-8 flex-1 flex flex-col justify-between">
            <div>
              <h3 className="font-newsletter-display text-2xl sm:text-3xl font-bold text-[#0f172a] leading-tight">
                {cfg.webinarTitle}
              </h3>

              <div className="mt-5 space-y-2.5 text-sm text-[#1e293b]">
                <div className="inline-flex items-center gap-2.5 font-semibold">
                  <Calendar className="size-4 text-[#375896] shrink-0" aria-hidden="true" />
                  <span>{cfg.webinarDateDisplay}</span>
                </div>
                <div className="flex items-center gap-2.5 font-medium">
                  <Users className="size-4 text-[#375896] shrink-0" aria-hidden="true" />
                  <span>{cfg.webinarPresenters}</span>
                </div>
              </div>

              <p className="mt-4 text-sm text-[#334155] leading-relaxed">
                {cfg.webinarDescription}
              </p>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              {!isExpired ? (
                <a
                  href={registrationHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackEvent("newsletter_cta_click", {
                      issue_id: editionId,
                      cta_label: cfg.webinarCtaText,
                      cta_destination: registrationHref,
                    })
                  }
                  className="inline-flex items-center gap-2 rounded-full bg-[#375896] px-7 py-3.5 text-xs sm:text-sm font-bold uppercase tracking-wider text-white shadow-sm transition-all hover:bg-[#233b6c] focus:outline-none focus:ring-2 focus:ring-[#375896] focus:ring-offset-2"
                >
                  <span>{cfg.webinarCtaText}</span>
                  <ExternalLink className="size-4" aria-hidden="true" />
                </a>
              ) : cfg.webinarRecordingUrl ? (
                <a
                  href={cfg.webinarRecordingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackEvent("newsletter_cta_click", {
                      issue_id: editionId,
                      cta_label: "WATCH RECORDING",
                      cta_destination: cfg.webinarRecordingUrl,
                    })
                  }
                  className="inline-flex items-center gap-2 rounded-full bg-[#375896] px-7 py-3.5 text-xs sm:text-sm font-bold uppercase tracking-wider text-white shadow-sm transition-all hover:bg-[#233b6c]"
                >
                  <Video className="size-4" aria-hidden="true" />
                  <span>WATCH RECORDING</span>
                </a>
              ) : (
                <span className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-slate-50 px-5 py-2.5 text-xs font-semibold text-[#475569]">
                  <CheckCircle2 className="size-4 text-[#375896]" aria-hidden="true" />
                  This live webinar has concluded.
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Connect with SMG Callout */}
      <div
        className={cn(
          "mt-10 border-l-4 border-[#375896] px-7 py-6 rounded-r-2xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4",
          onAltBg ? "bg-white border-y border-r border-slate-200 shadow-xs" : "bg-[#f4f7fb]",
        )}
      >
        <p className="text-sm sm:text-base text-[#334155] leading-relaxed max-w-2xl">
          {cfg.connectText}
        </p>
        <Link
          to={cfg.connectUrl || "/contact"}
          onClick={() =>
            trackEvent("newsletter_cta_click", {
              issue_id: editionId,
              cta_label: cfg.connectCtaText,
              cta_destination: cfg.connectUrl || "/contact",
            })
          }
          className="shrink-0 inline-flex items-center justify-center rounded-full bg-[#375896] px-7 py-3 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#233b6c]"
        >
          {cfg.connectCtaText}
        </Link>
      </div>
    </div>
  );
}

export function NewsletterIssueView({
  edition,
  questions,
  isPreview = false,
}: NewsletterIssueViewProps) {
  useEffect(() => {
    trackEvent("newsletter_issue_view", {
      issue_id: edition.id,
      issue_slug: edition.slug,
      volume: edition.volume,
      issue_number: edition.issue_number,
    });
  }, [edition.id, edition.slug, edition.volume, edition.issue_number]);

  return (
    <article className="font-newsletter-body bg-white text-[#0f172a] w-full">
      {/* Draft Preview Banner */}
      {isPreview && (
        <div className="bg-amber-500 text-amber-950 px-4 py-2 text-center text-xs font-bold uppercase tracking-wider">
          Draft Preview Mode — This edition is not yet published publicly
        </div>
      )}

      {/* FULL-BLEED LUXURY EDITORIAL COVER HERO (spaced below fixed site Header) */}
      <section
        aria-label="Newsletter Cover"
        className="relative isolate overflow-hidden w-full bg-[#122344] pt-28 pb-16 sm:pt-36 sm:pb-20 lg:pt-40 lg:pb-24 text-white"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(125deg, #0d1b36 0%, #1c3566 48%, #375896 100%)",
          }}
        />
        <div
          className="absolute inset-0 opacity-15 mix-blend-overlay pointer-events-none"
          style={{
            backgroundImage: "url('/images/blog/smg-wallpaper.webp')",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />

        <div className="relative mx-auto max-w-7xl px-6 lg:px-12">
          {/* Top Breadcrumb + Utility Row */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-6 print:hidden">
            <div className="flex items-center gap-3 text-xs sm:text-sm">
              <Link
                to="/resources"
                className="inline-flex items-center gap-1.5 font-semibold text-blue-200 hover:text-white transition-colors"
              >
                <ArrowLeft className="size-4" aria-hidden="true" />
                Resources
              </Link>
              <span className="text-white/30">/</span>
              <Link
                to="/resources/newsletter"
                className="font-medium text-blue-200/80 hover:text-white transition-colors"
              >
                Quarterly Archive
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span className="hidden sm:inline-block text-[11px] font-bold uppercase tracking-[0.16em] text-[#e5be73]">
                {edition.issue_label}
              </span>
              {edition.pdf_url && (
                <a
                  href={edition.pdf_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                  onClick={() =>
                    trackEvent("newsletter_cta_click", {
                      issue_id: edition.id,
                      cta_label: "Download PDF",
                      cta_destination: edition.pdf_url,
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-4 py-1.5 text-xs font-semibold text-white backdrop-blur-sm hover:bg-white/25 transition-colors"
                >
                  <Download className="size-3.5" aria-hidden="true" />
                  Download PDF
                </a>
              )}
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white backdrop-blur-sm hover:bg-white/20 transition-colors"
              >
                <Printer className="size-3.5" aria-hidden="true" />
                Print / Save PDF
              </button>
            </div>
          </div>

          {/* 2-Column Editorial Hero */}
          <div className="mt-10 grid gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#e5be73] backdrop-blur-sm">
                <span>QUARTERLY BUSINESS INTELLIGENCE</span>
              </div>

              <p className="mt-5 text-xs font-bold uppercase tracking-[0.16em] text-blue-200">
                {edition.eyebrow}
              </p>

              <h1 className="mt-2 font-newsletter-display text-5xl sm:text-6xl xl:text-[4.5rem] font-bold tracking-tight text-white leading-[1.03]">
                {edition.title}
              </h1>

              <div className="mt-6 h-1 w-20 rounded-full bg-[#e5be73]" aria-hidden="true" />

              <p className="mt-6 text-lg sm:text-xl italic text-blue-100 leading-relaxed max-w-xl">
                {edition.subtitle}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4 print:hidden">
                <a
                  href={`#${edition.sections[0]?.id || "from-smg"}`}
                  className="inline-flex items-center gap-2 rounded-full bg-white px-8 py-3.5 text-xs sm:text-sm font-bold uppercase tracking-wider text-[#122344] shadow-lg transition-all hover:bg-blue-50 hover:-translate-y-0.5"
                >
                  <span>Start Reading</span>
                  <ArrowDown className="size-4" aria-hidden="true" />
                </a>
                <span className="rounded-full border border-white/20 bg-white/5 px-4 py-2 text-xs font-semibold tracking-wider text-blue-100">
                  VOL. {edition.volume} | ISSUE {edition.issue_number}
                </span>
              </div>
            </div>

            {edition.cover_image_url && (
              <div className="lg:col-span-6">
                <div className="relative rounded-3xl bg-white/95 p-3 sm:p-4 shadow-2xl ring-1 ring-white/20">
                  <img
                    src={edition.cover_image_url}
                    alt={edition.cover_image_alt}
                    className="w-full h-auto rounded-2xl object-cover"
                  />
                </div>
                {edition.cover_caption && (
                  <p className="mt-3.5 text-center text-xs sm:text-sm italic text-blue-200">
                    {edition.cover_caption}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* FULL-WIDTH STICKY SECTION NAVIGATION */}
      <nav
        aria-label="Newsletter sections"
        className="sticky top-0 z-30 w-full border-b border-slate-200 bg-white/95 backdrop-blur-md shadow-xs print:hidden"
      >
        <div className="mx-auto max-w-7xl px-6 lg:px-12 py-3 flex items-center gap-1.5 overflow-x-auto md:overflow-visible md:flex-wrap [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#375896] shrink-0 pr-3 mr-1 border-r border-slate-200">
            <List className="size-3.5" aria-hidden="true" />
            In This Issue
          </span>
          {edition.sections.map((sec) => (
            <a
              key={sec.id}
              href={`#${sec.id}`}
              className="shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold text-slate-600 transition-colors hover:bg-[#375896] hover:text-white"
            >
              {sec.navLabel}
            </a>
          ))}
        </div>
      </nav>

      {/* FULL-WIDTH ALTERNATING EDITORIAL BANDS */}
      <div>
        {edition.sections.map((section, idx) => {
          const isInteractive =
            section.type === "industry_iq" || section.type === "business_pulse";
          const isAltBg = idx % 2 === 1;

          return (
            <section
              key={section.id}
              id={section.id}
              className={cn(
                "w-full scroll-mt-16 border-b border-slate-200/80 py-16 sm:py-24",
                isInteractive
                  ? "bg-gradient-to-b from-[#edf2fa] to-[#f7f9fc]"
                  : isAltBg
                    ? "bg-[#f8fafc]"
                    : "bg-white",
              )}
            >
              <div className="mx-auto max-w-7xl px-6 lg:px-12">
                <SectionHeader section={section} />
                {renderSectionBody(section, edition, questions, isAltBg || isInteractive)}
              </div>
            </section>
          );
        })}
      </div>

      {/* FULL-WIDTH BRANDED CLOSING BANNER */}
      <footer className="w-full bg-gradient-to-br from-[#0d1b36] via-[#1c3566] to-[#375896] text-white">
        <div className="mx-auto max-w-7xl px-6 lg:px-12 py-14 sm:py-16 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div>
            <img
              src="/smg-logo-white.svg"
              alt="SMG Accountants, Bookkeepers & Advisors"
              className="h-10 w-auto"
            />
            <h2 className="mt-5 font-newsletter-display text-3xl sm:text-4xl font-bold text-white">
              {edition.title}
            </h2>
            <p className="mt-2 text-sm text-blue-100">{edition.footer_tagline}</p>
            <p className="mt-1 text-xs text-blue-200">
              Quarterly publication · {edition.issue_label}
            </p>
          </div>
          <div className="print:hidden">
            <Link
              to="/resources/newsletter"
              className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-7 py-3 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-white hover:text-[#122344]"
            >
              Browse Quarterly Archive
            </Link>
          </div>
        </div>
      </footer>
    </article>
  );
}
