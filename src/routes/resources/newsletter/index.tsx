import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, BookOpen, Calendar, Download } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { SubpageHero } from "@/components/site/SubpageHero";
import { getPublishedNewsletterEditions } from "@/lib/newsletter.server";

export const Route = createFileRoute("/resources/newsletter/")({
  head: () => ({
    meta: [
      { title: "Mind Your Business — Quarterly Newsletter Archive | SMG ABA" },
      {
        name: "description",
        content:
          "Browse all quarterly issues of Mind Your Business by SMG Accountants, Bookkeepers & Advisors — featuring tax planning, business trends, Industry IQ benchmarks, and owner insights.",
      },
    ],
  }),
  loader: async () => {
    try {
      const { editions } = await getPublishedNewsletterEditions();
      return { editions };
    } catch {
      return { editions: [] };
    }
  },
  component: NewsletterArchivePage,
});

function NewsletterArchivePage() {
  const { editions } = Route.useLoaderData();

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main>
        <SubpageHero
          bgImage="/images/stock/unsplash-photo-1450133064473-71024230f91b.webp"
          eyebrow="Quarterly Business Intelligence"
          title="Mind Your Business"
          description="Knowledge matters. Better decisions build stronger businesses. Explore SMG's interactive quarterly publication for business owners."
          buttonText="BACK TO RESOURCES"
          buttonHref="/resources"
        />

        <section className="section-y bg-[#f3f4f6]">
          <div className="mx-auto max-w-6xl px-6 lg:px-10">
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <div>
                <Link
                  to="/resources"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#375896] hover:underline"
                >
                  <ArrowLeft className="size-4" aria-hidden="true" />
                  All Resources
                </Link>
                <h2 className="mt-2 font-newsletter-display text-3xl font-bold text-[#375896]">
                  Quarterly Edition Archive
                </h2>
              </div>
              <span className="rounded-full bg-[#375896]/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#375896]">
                {editions.length} {editions.length === 1 ? "Edition" : "Editions"}
              </span>
            </div>

            {editions.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
                <BookOpen className="mx-auto size-10 text-slate-400" />
                <h3 className="mt-4 text-lg font-bold text-slate-900">
                  No published editions yet
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Check back soon for the next quarterly issue of Mind Your Business.
                </p>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2">
                {editions.map((ed) => (
                  <article
                    key={ed.id}
                    className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:shadow-md flex flex-col"
                  >
                    <div className="bg-gradient-to-br from-[#2b467a] via-[#375896] to-[#274070] p-6 text-white">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-blue-200">
                        <span>
                          VOL. {ed.volume} | ISSUE {ed.issue_number}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="size-3.5" aria-hidden="true" />
                          {ed.issue_label}
                        </span>
                      </div>
                      <h3 className="mt-2 font-newsletter-display text-2xl sm:text-3xl font-bold text-white">
                        {ed.title}
                      </h3>
                      <p className="mt-1 text-xs sm:text-sm italic text-blue-100">
                        {ed.subtitle}
                      </p>
                    </div>

                    {ed.cover_image_url && (
                      <div className="bg-slate-50 px-6 pt-5">
                        <img
                          src={ed.cover_image_url}
                          alt={ed.cover_image_alt || ed.title}
                          className="w-full h-52 object-cover rounded-xl border border-slate-200"
                        />
                      </div>
                    )}

                    <div className="p-6 flex-1 flex flex-col justify-between">
                      <p className="text-sm text-slate-600 leading-relaxed">
                        {ed.seo_description}
                      </p>

                      <div className="mt-6 flex flex-wrap items-center gap-3">
                        <Link
                          to="/resources/newsletter/$slug"
                          params={{ slug: ed.slug }}
                          className="inline-flex items-center gap-2 rounded-full bg-[#375896] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-all hover:bg-[#2c477a]"
                        >
                          Read Interactive Issue
                          <ArrowRight className="size-4" aria-hidden="true" />
                        </Link>
                        {ed.pdf_url && (
                          <a
                            href={ed.pdf_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            download
                            className="inline-flex items-center gap-2 rounded-full border border-[#375896] bg-white px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#375896] transition-all hover:bg-[#375896]/5"
                          >
                            <Download className="size-3.5" aria-hidden="true" />
                            Download PDF
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
