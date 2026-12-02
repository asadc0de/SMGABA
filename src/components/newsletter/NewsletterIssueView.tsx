import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  Calendar,
  ExternalLink,
  List,
  Video,
  Users,
  CheckCircle2,
  Printer,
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

function TakeawayBox({ title, text }: { title: string; text: string }) {
  return (
    <div className="mt-7 border-l-4 border-[#375896] bg-[#f1f5f9] px-5 py-4 rounded-r-lg">
      <p className="text-sm font-bold text-[#0f172a]">{title}</p>
      <p className="mt-1 text-sm text-[#334155] leading-relaxed">{text}</p>
    </div>
  );
}

function CalloutBox({ title, text }: { title?: string | undefined; text: string }) {
  return (
    <div className="mt-6 border-l-4 border-[#375896] bg-[#f1f5f9] px-5 py-4 rounded-r-lg">
      <p className="text-sm text-[#334155] leading-relaxed">
        {title && <strong className="text-[#0f172a]">{title} </strong>}
        {text}
      </p>
    </div>
  );
}

function SectionHeader({ section }: { section: NewsletterSection }) {
  return (
    <header>
      <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#334155]">
        {section.numberLabel}
      </p>
      <h2 className="mt-2 font-newsletter-display text-2xl sm:text-3xl lg:text-[2rem] font-bold text-[#375896] leading-[1.18]">
        {section.heading}
      </h2>
    </header>
  );
}

function renderSectionBody(
  section: NewsletterSection,
  edition: NewsletterEdition,
  questions: NewsletterQuizQuestion[],
) {
  switch (section.type) {
    case "editorial_intro":
      return (
        <div className="mt-5 grid gap-8 lg:grid-cols-12 items-start">
          <div className="lg:col-span-7 space-y-4">
            {section.subheading && (
              <p className="text-base font-bold text-[#0f172a] leading-snug">
                {section.subheading}
              </p>
            )}
            {section.introParagraphs?.map((p, i) => (
              <p key={i} className="text-sm sm:text-[15px] text-[#334155] leading-relaxed">
                {p}
              </p>
            ))}
          </div>

          {section.sidebarBox && (
            <aside className="lg:col-span-5 rounded-2xl border border-[#cbd5e1] bg-white p-6 shadow-sm">
              {section.sidebarBox.eyebrow && (
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#475569]">
                  {section.sidebarBox.eyebrow}
                </p>
              )}
              <h3 className="mt-2 whitespace-pre-line font-newsletter-display text-xl sm:text-2xl font-bold text-[#375896] leading-snug">
                {section.sidebarBox.heading}
              </h3>
              <div className="mt-4 space-y-3">
                {section.sidebarBox.paragraphs?.map((p, i) => (
                  <p key={i} className="text-sm text-[#334155] leading-relaxed">
                    {p}
                  </p>
                ))}
              </div>
            </aside>
          )}

          {section.callout && (
            <div className="lg:col-span-12">
              <CalloutBox title={section.callout.title} text={section.callout.text} />
            </div>
          )}
        </div>
      );

    case "trends_kpi":
      return (
        <div className="mt-4">
          {section.introParagraphs?.map((p, i) => (
            <p key={i} className="text-sm sm:text-[15px] text-[#334155] leading-relaxed">
              {p}
            </p>
          ))}

          {section.cards && section.cards.length > 0 && (
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {section.cards.map((card) => (
                <div
                  key={card.id}
                  className="rounded-2xl border border-[#cbd5e1] bg-white p-5 shadow-sm"
                >
                  {card.badge && (
                    <p className="font-newsletter-display text-3xl font-bold text-[#375896]">
                      {card.badge}
                    </p>
                  )}
                  <h3 className="mt-2 text-sm font-bold text-[#0f172a]">{card.title}</h3>
                  <p className="mt-1 text-xs sm:text-sm text-[#475569] leading-relaxed">
                    {card.description}
                  </p>
                </div>
              ))}
            </div>
          )}

          <div className="mt-6 space-y-4">
            {section.bodyParagraphs?.map((p, i) => (
              <p key={i} className="text-sm sm:text-[15px] text-[#334155] leading-relaxed">
                {p}
              </p>
            ))}
          </div>

          {section.takeaway && (
            <TakeawayBox title={section.takeaway.title} text={section.takeaway.text} />
          )}

          {section.sources && section.sources.length > 0 && (
            <div className="mt-4 text-center text-xs text-[#64748b]">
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
        <div className="mt-4">
          {section.introParagraphs?.map((p, i) => (
            <p key={i} className="text-sm sm:text-[15px] text-[#334155] leading-relaxed">
              {p}
            </p>
          ))}

          {section.subheading && (
            <h3 className="mt-6 font-newsletter-display text-xl sm:text-2xl font-bold text-[#375896]">
              {section.subheading}
            </h3>
          )}

          <div className="mt-4 grid gap-7 lg:grid-cols-12 items-start">
            <div className="lg:col-span-7 space-y-5">
              {section.cards?.map((card) => (
                <div key={card.id}>
                  <h4 className="text-sm sm:text-base font-bold text-[#0f172a]">
                    {card.badge} {card.title}
                  </h4>
                  <p className="mt-1 text-sm text-[#334155] leading-relaxed">
                    {card.description}
                  </p>
                </div>
              ))}
            </div>

            {section.sidebarBox && (
              <aside className="lg:col-span-5 rounded-2xl border border-[#cbd5e1] bg-white p-6 shadow-sm">
                {section.sidebarBox.eyebrow && (
                  <div className="rounded-xl bg-[#375896] px-4 py-2.5 text-center text-[11px] font-bold uppercase tracking-[0.12em] text-white">
                    {section.sidebarBox.eyebrow}
                  </div>
                )}
                <h4 className="mt-4 font-newsletter-display text-xl sm:text-2xl font-bold text-[#0f172a]">
                  {section.sidebarBox.heading}
                </h4>
                {section.sidebarBox.paragraphs?.map((p, i) => (
                  <p key={i} className="mt-2 text-sm text-[#334155]">
                    {p}
                  </p>
                ))}
                {section.sidebarBox.bullets && (
                  <ul className="mt-3 space-y-1.5 list-disc pl-5 text-sm text-[#334155]">
                    {section.sidebarBox.bullets.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                )}
              </aside>
            )}
          </div>

          <div className="mt-6 space-y-4">
            {section.bodyParagraphs?.map((p, i) => (
              <p key={i} className="text-sm sm:text-[15px] text-[#334155] leading-relaxed">
                {p}
              </p>
            ))}
          </div>

          {section.takeaway && (
            <TakeawayBox title={section.takeaway.title} text={section.takeaway.text} />
          )}

          {section.sources && section.sources.length > 0 && (
            <div className="mt-4 text-center text-xs text-[#64748b]">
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
        <div className="mt-4">
          {section.introParagraphs?.map((p, i) => (
            <p key={i} className="text-sm sm:text-[15px] text-[#334155] leading-relaxed">
              {p}
            </p>
          ))}

          <div className="mt-6 grid gap-7 lg:grid-cols-12 items-start">
            <div className="lg:col-span-7">
              {section.bulletHeading && (
                <h3 className="font-newsletter-display text-xl sm:text-2xl font-bold text-[#375896]">
                  {section.bulletHeading}
                </h3>
              )}
              {section.bullets && (
                <ul className="mt-3 space-y-2 list-disc pl-5 text-sm text-[#334155] leading-relaxed">
                  {section.bullets.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              )}

              {section.deltaCards && (
                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {section.deltaCards.map((dc, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl border border-[#cbd5e1] bg-[#f8fafc] p-4 text-center"
                    >
                      <p className="text-xs font-bold text-[#1e293b]">{dc.label}</p>
                      <p
                        className={cn(
                          "mt-1 font-newsletter-display text-3xl font-bold",
                          dc.tone === "positive"
                            ? "text-emerald-700"
                            : dc.tone === "negative"
                              ? "text-rose-700"
                              : "text-[#375896]",
                        )}
                      >
                        {dc.value}
                      </p>
                      <p className="mt-1 text-xs text-[#475569]">{dc.detail}</p>
                    </div>
                  ))}
                </div>
              )}
              {section.deltaFootnote && (
                <p className="mt-2.5 text-xs italic text-[#64748b]">
                  {section.deltaFootnote}
                </p>
              )}
            </div>

            {section.sidebarBox && (
              <aside className="lg:col-span-5 rounded-2xl border border-[#cbd5e1] bg-white p-6 shadow-sm">
                {section.sidebarBox.eyebrow && (
                  <p className="text-center text-[11px] font-bold uppercase tracking-[0.12em] text-[#0f172a]">
                    {section.sidebarBox.eyebrow}
                  </p>
                )}
                <h4 className="mt-1 text-center text-sm font-semibold text-[#1e293b]">
                  {section.sidebarBox.heading}
                </h4>
                {section.sidebarBox.tableIntro && (
                  <p className="mt-3 text-xs sm:text-sm text-[#334155] leading-relaxed">
                    {section.sidebarBox.tableIntro}
                  </p>
                )}

                {section.sidebarBox.tableRows && (
                  <div className="mt-4 overflow-x-auto rounded-lg border border-[#334155]">
                    <table className="w-full border-collapse text-left text-xs sm:text-sm">
                      <thead>
                        <tr className="border-b border-[#334155] bg-[#f8fafc]">
                          <th className="px-3 py-2 font-bold text-[#0f172a]">Metric</th>
                          <th className="border-l border-[#cbd5e1] px-3 py-2 font-bold text-[#0f172a]">
                            Before
                          </th>
                          <th className="border-l border-[#cbd5e1] px-3 py-2 font-bold text-[#0f172a]">
                            After
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {section.sidebarBox.tableRows.map((row) => (
                          <tr
                            key={row.metric}
                            className="border-b border-[#cbd5e1] last:border-b-0"
                          >
                            <td className="px-3 py-2 font-medium text-[#1e293b]">
                              {row.metric}
                            </td>
                            <td className="border-l border-[#cbd5e1] px-3 py-2 text-[#334155]">
                              {row.before}
                            </td>
                            <td className="border-l border-[#cbd5e1] px-3 py-2 font-semibold text-[#0f172a]">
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

          <div className="mt-6 space-y-4">
            {section.bodyParagraphs?.map((p, i) => (
              <p key={i} className="text-sm sm:text-[15px] text-[#334155] leading-relaxed">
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
        <div className="mt-4">
          {section.introParagraphs?.map((p, i) => (
            <p key={i} className="text-sm sm:text-[15px] text-[#334155] leading-relaxed">
              {p}
            </p>
          ))}

          {section.cards && (
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {section.cards.map((card) => (
                <div
                  key={card.id}
                  className="rounded-2xl border border-[#cbd5e1] bg-white p-5 shadow-sm"
                >
                  {card.badge && (
                    <p className="font-newsletter-display text-2xl font-bold text-[#375896]">
                      {card.badge}
                    </p>
                  )}
                  <h3 className="mt-2 font-newsletter-display text-lg font-bold text-[#375896]">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-[#334155] leading-relaxed">
                    {card.description}
                  </p>
                </div>
              ))}
            </div>
          )}

          {section.callout && (
            <CalloutBox title={section.callout.title} text={section.callout.text} />
          )}

          {section.subheading && (
            <h3 className="mt-7 font-newsletter-display text-xl sm:text-2xl font-bold text-[#375896]">
              {section.subheading}
            </h3>
          )}
          <div className="mt-2 space-y-4">
            {section.bodyParagraphs?.map((p, i) => (
              <p key={i} className="text-sm sm:text-[15px] text-[#334155] leading-relaxed">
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
        <div className="mt-4">
          {section.subheading && (
            <p className="text-sm font-medium text-[#475569] mb-3">{section.subheading}</p>
          )}
          {section.introParagraphs?.map((p, i) => (
            <p key={i} className="text-sm sm:text-[15px] text-[#334155] leading-relaxed">
              {p}
            </p>
          ))}

          {section.cards && (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {section.cards.map((card) => (
                <div
                  key={card.id}
                  className="rounded-2xl border border-[#cbd5e1] bg-white p-5 shadow-sm"
                >
                  {card.badge && (
                    <p className="font-newsletter-display text-2xl font-bold text-[#375896]">
                      {card.badge}
                    </p>
                  )}
                  <h3 className="mt-1.5 font-newsletter-display text-lg font-bold text-[#375896] leading-snug">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-[#334155] leading-relaxed">
                    {card.description}
                  </p>
                </div>
              ))}
            </div>
          )}

          {section.bodyParagraphs && section.bodyParagraphs.length > 0 && (
            <div className="mt-6 space-y-4">
              {section.bodyParagraphs.map((p, i) => (
                <p key={i} className="text-sm sm:text-[15px] text-[#334155] leading-relaxed">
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
        <div className="mt-4">
          {section.introParagraphs?.map((p, i) => (
            <p key={i} className="text-sm sm:text-[15px] text-[#334155] leading-relaxed">
              {p}
            </p>
          ))}
          <IndustryIqChallenge
            issueId={edition.id}
            section={section}
            questions={questions}
          />
        </div>
      );

    case "business_pulse":
      return (
        <div className="mt-4">
          {section.introParagraphs?.map((p, i) => (
            <p key={i} className="text-sm sm:text-[15px] text-[#334155] leading-relaxed">
              {p}
            </p>
          ))}
          <BusinessPulseSurvey issueId={edition.id} section={section} />
        </div>
      );

    case "events_community":
      return <EventsCommunitySection section={section} editionId={edition.id} />;

    case "sources_notes":
      return (
        <div className="mt-4">
          {section.sourcesConfig && (
            <>
              <p className="text-sm text-[#334155]">{section.sourcesConfig.leadNote}</p>
              <dl className="mt-5 space-y-3">
                {section.sourcesConfig.sourceEntries.map((entry, idx) => (
                  <div key={idx} className="text-sm text-[#334155] leading-relaxed">
                    <dt className="inline font-bold text-[#0f172a]">{entry.category} </dt>
                    <dd className="inline">
                      {entry.text}
                      {entry.links && entry.links.length > 0 && (
                        <span className="ml-2 inline-flex flex-wrap gap-x-3 gap-y-1">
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
                        </span>
                      )}
                    </dd>
                  </div>
                ))}
              </dl>

              <p className="mt-5 text-xs sm:text-sm text-[#475569]">
                {section.sourcesConfig.closingNote}
              </p>

              <div className="mt-7 border-l-4 border-[#375896] bg-[#f1f5f9] px-5 py-4 rounded-r-lg">
                <p className="text-sm font-bold text-[#0f172a]">
                  {section.sourcesConfig.disclaimerTitle}
                </p>
                <p className="mt-1 text-xs sm:text-sm text-[#334155] leading-relaxed">
                  {section.sourcesConfig.disclaimerText}
                </p>
              </div>
            </>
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
}: {
  section: NewsletterSection;
  editionId: string;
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
    <div className="mt-4">
      {section.introParagraphs?.map((p, i) => (
        <p key={i} className="text-sm sm:text-[15px] text-[#334155] leading-relaxed">
          {p}
        </p>
      ))}

      {/* Food Drive Community Block */}
      {cfg.communityImageUrl && (
        <div className="mt-5 overflow-hidden rounded-2xl border border-[#cbd5e1] bg-white shadow-sm">
          <img
            src={cfg.communityImageUrl}
            alt={cfg.communityImageAlt || cfg.communityTitle}
            className="w-full h-auto object-cover"
            loading="lazy"
          />
        </div>
      )}
      <div className="mt-4">
        <p className="text-sm sm:text-[15px] text-[#334155] leading-relaxed">
          <strong className="text-[#0f172a]">{cfg.communityTitle}:</strong>{" "}
          {cfg.communityText}
        </p>
      </div>

      {/* Upcoming Webinar Block (HTML text preserved for accessibility) */}
      <div className="mt-8">
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#375896]">
          {cfg.webinarEyebrow}
        </p>

        <div className="mt-3 overflow-hidden rounded-2xl border border-[#cbd5e1] bg-gradient-to-br from-[#eff4fb] via-white to-[#e8eff9] p-6 sm:p-7 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#cbd5e1]/80 pb-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#375896]">
              <Video className="size-4" aria-hidden="true" />
              Webinar
            </span>
            {cfg.webinarPartnerLabel && (
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#475569]">
                {cfg.webinarPartnerLabel}
              </span>
            )}
          </div>

          <h3 className="mt-4 font-newsletter-display text-2xl sm:text-3xl font-bold text-[#375896] leading-tight">
            {cfg.webinarTitle}
          </h3>

          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-6 text-xs sm:text-sm text-[#1e293b]">
            <div className="inline-flex items-center gap-2 font-semibold">
              <Calendar className="size-4 text-[#375896] shrink-0" aria-hidden="true" />
              <span>{cfg.webinarDateDisplay}</span>
            </div>
            <div className="inline-flex items-center gap-2 font-medium">
              <Users className="size-4 text-[#375896] shrink-0" aria-hidden="true" />
              <span>{cfg.webinarPresenters}</span>
            </div>
          </div>

          <p className="mt-4 text-sm text-[#334155] leading-relaxed">
            {cfg.webinarDescription}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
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
                className="inline-flex items-center gap-2 rounded-full bg-[#375896] px-7 py-3 text-xs sm:text-sm font-bold uppercase tracking-wider text-white shadow-sm transition-all hover:bg-[#2c477a] focus:outline-none focus:ring-2 focus:ring-[#375896] focus:ring-offset-2"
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
                className="inline-flex items-center gap-2 rounded-full bg-[#375896] px-7 py-3 text-xs sm:text-sm font-bold uppercase tracking-wider text-white shadow-sm transition-all hover:bg-[#2c477a]"
              >
                <Video className="size-4" aria-hidden="true" />
                <span>WATCH RECORDING</span>
              </a>
            ) : (
              <span className="inline-flex items-center gap-2 rounded-full border border-[#cbd5e1] bg-white px-5 py-2.5 text-xs font-semibold text-[#475569]">
                <CheckCircle2 className="size-4 text-[#375896]" aria-hidden="true" />
                This live webinar has concluded.
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Connect with SMG Callout */}
      <div className="mt-7 border-l-4 border-[#375896] bg-[#f1f5f9] px-5 py-4 rounded-r-lg">
        <p className="text-sm text-[#334155] leading-relaxed">{cfg.connectText}</p>
        <div className="mt-3">
          <Link
            to={cfg.connectUrl || "/contact"}
            onClick={() =>
              trackEvent("newsletter_cta_click", {
                issue_id: editionId,
                cta_label: cfg.connectCtaText,
                cta_destination: cfg.connectUrl || "/contact",
              })
            }
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold uppercase tracking-wider text-[#375896] hover:underline"
          >
            {cfg.connectCtaText}
          </Link>
        </div>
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
    <article className="font-newsletter-body bg-[#f3f4f6] text-[#0f172a] pb-16">
      {/* Draft Preview Banner */}
      {isPreview && (
        <div className="bg-amber-500 text-amber-950 px-4 py-2 text-center text-xs font-bold uppercase tracking-wider">
          Draft Preview Mode — This edition is not yet published publicly
        </div>
      )}

      {/* Top Breadcrumb & Utility Bar */}
      <div className="bg-white border-b border-slate-200 print:hidden">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4 text-xs sm:text-sm">
            <Link
              to="/resources"
              className="inline-flex items-center gap-1.5 font-semibold text-[#375896] hover:underline"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Resources
            </Link>
            <span className="text-slate-300">/</span>
            <Link
              to="/resources/newsletter"
              className="font-medium text-slate-600 hover:text-[#375896]"
            >
              Quarterly Archive
            </Link>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Printer className="size-3.5" aria-hidden="true" />
            Print / Save PDF
          </button>
        </div>
      </div>

      {/* Main Newsletter Container */}
      <div className="mx-auto max-w-4xl px-3 sm:px-6 pt-6 sm:pt-8">
        {/* COVER PAGE */}
        <section
          aria-label="Newsletter Cover"
          className="overflow-hidden rounded-2xl bg-gradient-to-br from-[#2b467a] via-[#375896] to-[#274070] text-white shadow-lg"
        >
          <div className="p-6 sm:p-10 lg:p-12">
            {/* Top Bar: Logo + Edition Label */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-white/25 pb-6">
              <img
                src="/smg-logo-white.svg"
                alt="SMG Accountants, Bookkeepers & Advisors"
                className="h-11 w-auto self-start"
              />
              <div className="sm:text-right text-xs font-bold uppercase tracking-[0.12em] text-white/90 leading-relaxed">
                <p>QUARTERLY BUSINESS INTELLIGENCE</p>
                <p>{edition.issue_label}</p>
              </div>
            </div>

            {/* Eyebrow & Title */}
            <div className="mt-7 border-b border-white/25 pb-5">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-blue-200">
                {edition.eyebrow}
              </p>
              <h1 className="mt-2 font-newsletter-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white">
                {edition.title}
              </h1>
            </div>

            <p className="mt-4 text-base sm:text-lg italic text-blue-100">
              {edition.subtitle}
            </p>

            {/* Coin / Cover Artwork Frame */}
            {edition.cover_image_url && (
              <div className="mt-7 rounded-xl bg-white p-3 sm:p-4 shadow-md">
                <img
                  src={edition.cover_image_url}
                  alt={edition.cover_image_alt}
                  className="w-full h-auto rounded-lg object-cover"
                />
              </div>
            )}

            {edition.cover_caption && (
              <p className="mt-4 text-center text-xs sm:text-sm italic text-blue-100">
                {edition.cover_caption}
              </p>
            )}

            {/* Cover Footer */}
            <div className="mt-7 border-t border-white/25 pt-5 text-center text-xs sm:text-sm text-blue-100">
              <p>{edition.footer_tagline}</p>
              <p className="mt-1 font-semibold tracking-wider text-white">
                smgaba.com • VOL. {edition.volume} | ISSUE {edition.issue_number}
              </p>
            </div>
          </div>
        </section>

        {/* TABLE OF CONTENTS / SECTION ANCHORS */}
        <nav
          aria-label="Newsletter sections"
          className="sticky top-0 z-20 mt-6 rounded-xl border border-slate-200 bg-white/95 backdrop-blur px-4 py-3 shadow-sm print:hidden"
        >
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#375896] shrink-0 pr-2 border-r border-slate-200">
              <List className="size-3.5" aria-hidden="true" />
              Contents
            </span>
            {edition.sections.map((sec) => (
              <a
                key={sec.id}
                href={`#${sec.id}`}
                className="shrink-0 rounded-full px-3 py-1 text-xs font-semibold text-slate-600 transition-colors hover:bg-[#375896]/10 hover:text-[#375896]"
              >
                {sec.navLabel}
              </a>
            ))}
          </div>
        </nav>

        {/* ORDERED SECTIONS */}
        <div className="mt-6 space-y-6">
          {edition.sections.map((section) => (
            <section
              key={section.id}
              id={section.id}
              className="scroll-mt-20 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
            >
              {/* Top SMG Blue Accent Bar (matching Canva PDF pages) */}
              <div className="h-3 w-full bg-gradient-to-r from-[#2b467a] via-[#375896] to-[#2b467a]" />
              <div className="p-6 sm:p-9 lg:p-11">
                <SectionHeader section={section} />
                {renderSectionBody(section, edition, questions)}
              </div>
            </section>
          ))}
        </div>

        {/* BOTTOM BRANDED FOOTER BANNER (PDF Page 12) */}
        <footer className="mt-6 overflow-hidden rounded-2xl bg-gradient-to-br from-[#2b467a] via-[#375896] to-[#274070] p-7 sm:p-10 text-white shadow-md">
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
        </footer>
      </div>
    </article>
  );
}
