import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import {
  ChevronDown,
  PlayCircle,
  Search,
  Lock,
  ExternalLink,
  HelpCircle,
  Clock,
  ArrowRight,
} from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { SubpageHero } from "@/components/site/SubpageHero";
import { Input } from "@/components/ui/input";
import {
  getPublicClientHubFaqs,
  type ClientHubFaqItem,
} from "@/lib/client-hub-faqs.server";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/client-hub-faqs")({
  head: () => ({
    meta: [
      { title: "Client Hub FAQs & Video Tutorials | SMG ABA" },
      {
        name: "description",
        content:
          "Step-by-step video tutorials and answers to frequently asked questions for navigating the SMG Client Hub portal.",
      },
    ],
  }),
  loader: async () => {
    try {
      const { faqs } = await getPublicClientHubFaqs();
      return { faqs };
    } catch {
      return { faqs: [] as ClientHubFaqItem[] };
    }
  },
  component: ClientHubFaqsPage,
});

const CLIENT_HUB_URL = "https://cc.cchaxcess.com/#/firm/KhOvqn";

function resolveVideoEmbed(rawUrl: string): {
  type: "iframe" | "video" | "none";
  src: string;
} {
  const url = (rawUrl || "").trim();
  if (!url) return { type: "none", src: "" };

  // Direct video file
  if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(url)) {
    return { type: "video", src: url };
  }

  // YouTube
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,})/,
  );
  if (ytMatch?.[1]) {
    return {
      type: "iframe",
      src: `https://www.youtube.com/embed/${ytMatch[1]}?rel=0`,
    };
  }

  // Vimeo
  const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeoMatch?.[1]) {
    return {
      type: "iframe",
      src: `https://player.vimeo.com/video/${vimeoMatch[1]}`,
    };
  }

  // Loom
  const loomMatch = url.match(/loom\.com\/(?:share|embed)\/([a-zA-Z0-9]+)/);
  if (loomMatch?.[1]) {
    return {
      type: "iframe",
      src: `https://www.loom.com/embed/${loomMatch[1]}`,
    };
  }

  // Generic embed URL
  return { type: "iframe", src: url };
}

function ClientHubFaqsPage() {
  const { faqs } = Route.useLoaderData();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [openFaqId, setOpenFaqId] = useState<string>(faqs[0]?.id || "");

  const categories = useMemo(() => {
    const cats = Array.from(
      new Set(faqs.map((f) => f.category).filter(Boolean)),
    );
    return ["All", ...cats];
  }, [faqs]);

  const filteredFaqs = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return faqs.filter((item) => {
      const matchesCat =
        activeCategory === "All" || item.category === activeCategory;
      const matchesSearch =
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [faqs, activeCategory, searchQuery]);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <main className="flex-1">
        <SubpageHero
          bgImage="/images/stock/unsplash-photo-1460925895917-afdab827c52f.webp"
          eyebrow="Client Hub Portal Guide"
          title="Client Hub FAQs"
          description="Watch quick step-by-step video tutorials and find answers on logging in, uploading documents, e-signing returns, and managing your SMG Client Hub portal."
          buttonText="OPEN CLIENT HUB LOGIN"
          buttonHref={CLIENT_HUB_URL}
        />

        {/* Filter & Search Bar */}
        <section className="border-b border-slate-200 bg-white py-6">
          <div className="mx-auto max-w-5xl px-6 lg:px-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={cn(
                    "rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition-all",
                    activeCategory === cat
                      ? "bg-[#375896] text-white shadow-sm"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200",
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="relative w-full md:w-72">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
              <Input
                type="text"
                placeholder="Search portal questions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 rounded-full border-slate-200 bg-slate-50 text-sm"
              />
            </div>
          </div>
        </section>

        {/* FAQ Accordion List with Video Tutorials */}
        <section className="bg-[#f8fafc] py-14 sm:py-20">
          <div className="mx-auto max-w-5xl px-6 lg:px-8">
            {filteredFaqs.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
                <HelpCircle className="mx-auto size-10 text-slate-400" />
                <h2 className="mt-4 font-serif-hero text-2xl font-bold text-slate-900">
                  No matching questions found
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  Try clearing your search filter or contact our team for direct
                  assistance.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredFaqs.map((faq) => {
                  const isOpen = openFaqId === faq.id;
                  const embed = resolveVideoEmbed(faq.video_url);

                  return (
                    <div
                      key={faq.id}
                      className={cn(
                        "overflow-hidden rounded-2xl border bg-white transition-all",
                        isOpen
                          ? "border-[#375896] shadow-md"
                          : "border-slate-200 shadow-xs hover:border-slate-300",
                      )}
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaqId(isOpen ? "" : faq.id)}
                        className="w-full flex items-start justify-between gap-4 p-6 text-left"
                      >
                        <div className="flex-1">
                          <div className="flex flex-wrap items-center gap-2.5 mb-2">
                            <span className="rounded-full bg-[#375896]/10 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#375896]">
                              {faq.category}
                            </span>
                            {faq.duration_label && (
                              <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                                <Clock className="size-3.5" aria-hidden="true" />
                                {faq.duration_label}
                              </span>
                            )}
                            {embed.type !== "none" && (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                                <PlayCircle className="size-3.5" aria-hidden="true" />
                                Video Tutorial
                              </span>
                            )}
                          </div>
                          <h2 className="font-serif-hero text-xl sm:text-2xl font-bold text-[#0f172a] leading-snug">
                            {faq.question}
                          </h2>
                        </div>

                        <span
                          className={cn(
                            "mt-1 flex size-9 shrink-0 items-center justify-center rounded-full border transition-transform duration-200",
                            isOpen
                              ? "rotate-180 border-[#375896] bg-[#375896] text-white"
                              : "border-slate-200 bg-slate-50 text-slate-600",
                          )}
                        >
                          <ChevronDown className="size-4" aria-hidden="true" />
                        </span>
                      </button>

                      {isOpen && (
                        <div className="border-t border-slate-100 bg-slate-50/50 px-6 pb-7 pt-5 space-y-5">
                          {faq.summary && (
                            <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                              {faq.summary}
                            </p>
                          )}

                          {embed.type === "iframe" && (
                            <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-900 shadow-sm aspect-video">
                              <iframe
                                src={embed.src}
                                title={faq.question}
                                className="size-full"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                              />
                            </div>
                          )}

                          {embed.type === "video" && (
                            <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-900 shadow-sm aspect-video">
                              <video
                                src={embed.src}
                                controls
                                preload="metadata"
                                className="size-full"
                              />
                            </div>
                          )}

                          {embed.type === "none" && (
                            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center">
                              <PlayCircle
                                className="mx-auto size-8 text-[#375896]/60"
                                aria-hidden="true"
                              />
                              <p className="mt-2 text-xs sm:text-sm font-medium text-slate-600">
                                Video tutorial coming soon — our team is recording this
                                walkthrough.
                              </p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Bottom Help CTA */}
            <div className="mt-14 rounded-3xl bg-gradient-to-br from-[#122344] via-[#1c3566] to-[#375896] p-8 sm:p-10 text-white shadow-lg flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-200">
                  Need Additional Help?
                </p>
                <h3 className="mt-2 font-serif-hero text-2xl sm:text-3xl font-bold text-white">
                  Ready to access your SMG Client Hub?
                </h3>
                <p className="mt-2 text-sm text-blue-100 max-w-xl">
                  Sign in directly to your secure portal or reach out to our team if you
                  need login assistance.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <a
                  href={CLIENT_HUB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-xs sm:text-sm font-bold uppercase tracking-wider text-[#122344] shadow-md hover:bg-blue-50 transition-colors"
                >
                  <Lock className="size-3.5" aria-hidden="true" />
                  <span>Client Hub Login</span>
                  <ExternalLink className="size-3.5" aria-hidden="true" />
                </a>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3 text-xs sm:text-sm font-bold uppercase tracking-wider text-white hover:bg-white/20 transition-colors"
                >
                  <span>Contact SMG</span>
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
