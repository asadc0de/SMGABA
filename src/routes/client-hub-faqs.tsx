import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import {
  ChevronDown,
  PlayCircle,
  Search,
  HelpCircle,
  Clock,
  ArrowRight,
  Zap,
  Video,
  CheckCircle2,
  X,
} from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { SubpageHero } from "@/components/site/SubpageHero";
import { Input } from "@/components/ui/input";
import {
  getPublicClientHubResources,
  type ClientHubFaqItem,
  type ClientHubVideoItem,
  type ClientHubResourceSettings,
} from "@/lib/client-hub-faqs.server";
import { DEFAULT_RESOURCE_SETTINGS } from "@/data/clientHubResourcesData";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/client-hub-faqs")({
  head: () => ({
    meta: [
      { title: "Client Hub Resources & FAQs | SMG ABA" },
      {
        name: "description",
        content:
          "Welcome to the SMG Client Hub Resource Center: quick answers, tax engagement journey, step-by-step video tutorials, and 63 frequently asked questions.",
      },
    ],
  }),
  loader: async () => {
    try {
      return await getPublicClientHubResources();
    } catch {
      return {
        faqs: [] as ClientHubFaqItem[],
        videos: [] as ClientHubVideoItem[],
        settings: DEFAULT_RESOURCE_SETTINGS,
      };
    }
  },
  component: ClientHubResourcesPage,
});

function resolveVideoEmbed(rawUrl: string): {
  type: "iframe" | "video" | "none";
  src: string;
} {
  const url = (rawUrl || "").trim();
  if (!url) return { type: "none", src: "" };

  if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(url)) {
    return { type: "video", src: url };
  }

  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,})/,
  );
  if (ytMatch?.[1]) {
    return {
      type: "iframe",
      src: `https://www.youtube.com/embed/${ytMatch[1]}?rel=0`,
    };
  }

  const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeoMatch?.[1]) {
    return {
      type: "iframe",
      src: `https://player.vimeo.com/video/${vimeoMatch[1]}`,
    };
  }

  const loomMatch = url.match(/loom\.com\/(?:share|embed)\/([a-zA-Z0-9]+)/);
  if (loomMatch?.[1]) {
    return {
      type: "iframe",
      src: `https://www.loom.com/embed/${loomMatch[1]}`,
    };
  }

  // Google Drive share links block /view in iframes; use /preview instead
  const driveFileMatch = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (driveFileMatch?.[1]) {
    return {
      type: "iframe",
      src: `https://drive.google.com/file/d/${driveFileMatch[1]}/preview`,
    };
  }
  const driveOpenMatch = url.match(/drive\.google\.com\/(?:open|uc)\?[^#]*id=([a-zA-Z0-9_-]+)/);
  if (driveOpenMatch?.[1]) {
    return {
      type: "iframe",
      src: `https://drive.google.com/file/d/${driveOpenMatch[1]}/preview`,
    };
  }

  return { type: "iframe", src: url };
}

function VideoPlayer({ url, title }: { url: string; title: string }) {
  const embed = resolveVideoEmbed(url);
  if (embed.type === "iframe") {
    return (
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-900 shadow-sm aspect-video">
        <iframe
          src={embed.src}
          title={title}
          className="size-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }
  if (embed.type === "video") {
    return (
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-900 shadow-sm aspect-video">
        <video src={embed.src} controls preload="metadata" className="size-full" />
      </div>
    );
  }
  return null;
}

function ClientHubResourcesPage() {
  const loaderData = Route.useLoaderData();
  const faqs = loaderData?.faqs || [];
  const videos = loaderData?.videos || [];
  const settings: ClientHubResourceSettings =
    loaderData?.settings || DEFAULT_RESOURCE_SETTINGS;

  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [openFaqId, setOpenFaqId] = useState<string>(faqs[0]?.id || "");
  const [activeVideo, setActiveVideo] = useState<ClientHubVideoItem | null>(null);

  const quickAnswers = useMemo(
    () => faqs.filter((f) => f.is_quick_answer),
    [faqs],
  );

  const categories = useMemo(() => {
    const seen = new Set<string>();
    const ordered: string[] = [];
    for (const f of faqs) {
      if (f.category && !seen.has(f.category)) {
        seen.add(f.category);
        ordered.push(f.category);
      }
    }
    return ["All", ...ordered];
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

  const groupedFaqs = useMemo(() => {
    const groups = new Map<string, ClientHubFaqItem[]>();
    for (const faq of filteredFaqs) {
      const list = groups.get(faq.category) || [];
      list.push(faq);
      groups.set(faq.category, list);
    }
    return Array.from(groups.entries());
  }, [filteredFaqs]);

  const handleJumpToFaq = (faq: ClientHubFaqItem) => {
    setActiveCategory("All");
    setSearchQuery("");
    setOpenFaqId(faq.id);
    const el = document.getElementById(`faq-${faq.id}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    } else {
      document.getElementById("faqs-section")?.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <main className="flex-1">
        {/* 1. HERO (No duplicate Client Hub Login button inside page) */}
        <SubpageHero
          bgImage="/images/stock/unsplash-photo-1460925895917-afdab827c52f.webp"
          eyebrow={settings.heroEyebrow}
          title={settings.heroTitle}
          description={settings.heroDescription}
        />

        {/* Quick Section Anchor Bar */}
        <nav
          aria-label="Client Hub Resources sections"
          className="border-b border-slate-200 bg-white py-3.5"
        >
          <div className="mx-auto max-w-6xl px-6 lg:px-8 flex flex-wrap items-center gap-2 sm:gap-4 text-xs font-bold uppercase tracking-wider text-slate-600">
            <a href="#welcome" className="hover:text-[#375896] transition-colors">
              Overview
            </a>
            <span className="text-slate-300">•</span>
            <a href="#quick-answers" className="hover:text-[#375896] transition-colors">
              Quick Answers
            </a>
            <span className="text-slate-300">•</span>
            <a href="#engagement-journey" className="hover:text-[#375896] transition-colors">
              Tax Engagement Journey
            </a>
            <span className="text-slate-300">•</span>
            <a href="#video-tutorials" className="hover:text-[#375896] transition-colors">
              Video Tutorials ({videos.length})
            </a>
            <span className="text-slate-300">•</span>
            <a href="#faqs-section" className="hover:text-[#375896] transition-colors">
              All FAQs ({faqs.length})
            </a>
            <span className="text-slate-300">•</span>
            <a href="#support-section" className="hover:text-[#375896] transition-colors">
              Support
            </a>
          </div>
        </nav>

        {/* 2. WELCOME INTRODUCTION */}
        <section id="welcome" className="bg-white py-14 sm:py-18 border-b border-slate-200/80">
          <div className="mx-auto max-w-6xl px-6 lg:px-8">
            <div className="max-w-4xl">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#375896]">
                {settings.welcomeEyebrow}
              </p>
              <h2 className="mt-2 font-serif-hero text-3xl sm:text-4xl font-bold text-[#0f172a]">
                {settings.welcomeTitle}
              </h2>
              <div className="mt-6 space-y-4 text-base text-slate-700 leading-relaxed">
                {settings.welcomeParagraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
              {settings.welcomeClosing && (
                <p className="mt-5 text-sm sm:text-base font-bold text-[#375896]">
                  {settings.welcomeClosing}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* 3. QUICK ANSWERS SECTION */}
        {quickAnswers.length > 0 && (
          <section
            id="quick-answers"
            className="bg-[#f4f7fb] py-14 sm:py-18 border-b border-slate-200/80"
          >
            <div className="mx-auto max-w-6xl px-6 lg:px-8">
              <div className="max-w-3xl">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#375896]">
                  <Zap className="size-4" aria-hidden="true" />
                  <span>Most Common Questions</span>
                </div>
                <h2 className="mt-2 font-serif-hero text-3xl font-bold text-[#0f172a]">
                  {settings.quickAnswersTitle}
                </h2>
                <p className="mt-2 text-sm sm:text-base text-slate-600">
                  {settings.quickAnswersSubtitle}
                </p>
              </div>

              <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {quickAnswers.map((qa) => (
                  <button
                    key={qa.id}
                    type="button"
                    onClick={() => handleJumpToFaq(qa)}
                    className="group text-left rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#375896] hover:shadow-md flex flex-col justify-between"
                  >
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#375896]">
                        {qa.category}
                      </span>
                      <h3 className="mt-2 text-sm font-bold text-[#0f172a] leading-snug group-hover:text-[#375896]">
                        {qa.question}
                      </h3>
                      <p className="mt-2 text-xs text-slate-600 line-clamp-3 leading-relaxed">
                        {qa.summary}
                      </p>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#375896]">
                      View in FAQs
                      <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 4. TAX ENGAGEMENT JOURNEY GRAPHIC */}
        <section
          id="engagement-journey"
          className="bg-white py-14 sm:py-18 border-b border-slate-200/80"
        >
          <div className="mx-auto max-w-6xl px-6 lg:px-8">
            <div className="max-w-3xl">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#375896]">
                Step-by-Step Workflow
              </p>
              <h2 className="mt-2 font-serif-hero text-3xl font-bold text-[#0f172a]">
                {settings.journeyTitle}
              </h2>
              <p className="mt-2 text-sm sm:text-base text-slate-600">
                {settings.journeySubtitle}
              </p>
            </div>

            {settings.journeyImageUrl ? (
              <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
                <img
                  src={settings.journeyImageUrl}
                  alt={settings.journeyImageAlt || settings.journeyTitle}
                  className="w-full h-auto rounded-xl object-contain"
                />
              </div>
            ) : (
              <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {settings.journeySteps.map((step, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-[#f8fafc] p-5"
                  >
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#375896] text-xs font-bold text-white">
                      {idx + 1}
                    </span>
                    <span className="text-sm font-semibold text-[#0f172a] leading-snug pt-1">
                      {step}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </section>

        {/* 5. DEDICATED VIDEO TUTORIALS SECTION */}
        <section
          id="video-tutorials"
          className="bg-[#f4f7fb] py-14 sm:py-18 border-b border-slate-200/80"
        >
          <div className="mx-auto max-w-6xl px-6 lg:px-8">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#375896]">
                <Video className="size-4" aria-hidden="true" />
                <span>How-To Walkthrough Library</span>
              </div>
              <h2 className="mt-2 font-serif-hero text-3xl font-bold text-[#0f172a]">
                {settings.videosTitle}
              </h2>
              <p className="mt-2 text-sm sm:text-base text-slate-600">
                {settings.videosSubtitle}
              </p>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {videos.map((vid) => {
                const hasVideo = Boolean(vid.video_url && vid.video_url.trim());
                return (
                  <div
                    key={vid.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        {vid.duration_label ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-slate-500">
                            <Clock className="size-3" aria-hidden="true" />
                            {vid.duration_label}
                          </span>
                        ) : (
                          <span />
                        )}
                        <span
                          className={cn(
                            "rounded-full px-2 py-0.5 font-bold uppercase",
                            hasVideo
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-slate-100 text-slate-500",
                          )}
                        >
                          {hasVideo ? "Watch" : "Coming Soon"}
                        </span>
                      </div>
                      <h3 className="mt-2.5 text-sm font-bold text-[#0f172a] leading-snug">
                        {vid.title}
                      </h3>
                      {vid.coverage && (
                        <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                          {vid.coverage}
                        </p>
                      )}
                    </div>

                    <div className="mt-4">
                      {hasVideo ? (
                        <button
                          type="button"
                          onClick={() => setActiveVideo(vid)}
                          className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#375896] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#233b6c] transition-colors"
                        >
                          <PlayCircle className="size-4" aria-hidden="true" />
                          Watch Tutorial
                        </button>
                      ) : (
                        <span className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-400">
                          <PlayCircle className="size-4" aria-hidden="true" />
                          Video Pending
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 6. ALL 63 FAQs ACROSS 9 CATEGORIES */}
        <section id="faqs-section" className="bg-white py-14 sm:py-20">
          <div className="mx-auto max-w-6xl px-6 lg:px-8">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between border-b border-slate-200 pb-6">
              <div className="max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#375896]">
                  Complete Portal Guide
                </p>
                <h2 className="mt-2 font-serif-hero text-3xl sm:text-4xl font-bold text-[#0f172a]">
                  {settings.faqsTitle}
                </h2>
                <p className="mt-2 text-sm sm:text-base text-slate-600">
                  {settings.faqsSubtitle}
                </p>
              </div>

              <div className="relative w-full lg:w-80">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
                <Input
                  type="text"
                  placeholder="Search frequently asked questions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 rounded-full border-slate-300 bg-slate-50 text-sm"
                />
              </div>
            </div>

            {/* Category Navigation Pills */}
            <div className="mt-6 flex flex-wrap items-center gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={cn(
                    "rounded-full px-3.5 py-1.5 text-xs font-bold transition-all",
                    activeCategory === cat
                      ? "bg-[#375896] text-white shadow-sm"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200",
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Grouped FAQ Accordions */}
            {groupedFaqs.length === 0 ? (
              <div className="mt-10 rounded-2xl border border-slate-200 bg-slate-50 p-12 text-center">
                <HelpCircle className="mx-auto size-10 text-slate-400" />
                <h3 className="mt-4 font-serif-hero text-2xl font-bold text-slate-900">
                  No matching questions found
                </h3>
                <p className="mt-2 text-sm text-slate-600">
                  Try clearing your search filter or selecting &ldquo;All&rdquo; categories.
                </p>
              </div>
            ) : (
              <div className="mt-10 space-y-10">
                {groupedFaqs.map(([categoryName, items]) => (
                  <div key={categoryName}>
                    <h3 className="font-serif-hero text-xl sm:text-2xl font-bold text-[#375896] border-b border-slate-200 pb-2.5 mb-4">
                      {categoryName}
                    </h3>

                    <div className="space-y-3">
                      {items.map((faq) => {
                        const isOpen = openFaqId === faq.id;
                        const hasVideo = Boolean(
                          faq.video_url && faq.video_url.trim(),
                        );

                        return (
                          <div
                            key={faq.id}
                            id={`faq-${faq.id}`}
                            className={cn(
                              "overflow-hidden rounded-2xl border bg-white transition-all",
                              isOpen
                                ? "border-[#375896] shadow-sm"
                                : "border-slate-200 hover:border-slate-300",
                            )}
                          >
                            <button
                              type="button"
                              aria-expanded={isOpen}
                              onClick={() => setOpenFaqId(isOpen ? "" : faq.id)}
                              className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left"
                            >
                              <div className="flex-1 flex flex-wrap items-center gap-2.5">
                                <span className="text-sm sm:text-base font-bold text-[#0f172a]">
                                  {faq.question}
                                </span>
                                {hasVideo && (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                                    <PlayCircle className="size-3" aria-hidden="true" />
                                    Video
                                  </span>
                                )}
                              </div>

                              <span
                                className={cn(
                                  "flex size-8 shrink-0 items-center justify-center rounded-full border transition-transform duration-200",
                                  isOpen
                                    ? "rotate-180 border-[#375896] bg-[#375896] text-white"
                                    : "border-slate-200 bg-slate-50 text-slate-600",
                                )}
                              >
                                <ChevronDown className="size-4" aria-hidden="true" />
                              </span>
                            </button>

                            {isOpen && (
                              <div className="border-t border-slate-100 bg-slate-50/50 px-5 pb-5 pt-4 space-y-4">
                                {faq.summary && (
                                  <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed">
                                    {faq.summary}
                                  </p>
                                )}
                                {hasVideo && (
                                  <VideoPlayer
                                    url={faq.video_url}
                                    title={faq.question}
                                  />
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* 7. CONTACT & SUPPORT SECTION (No extra Client Hub Login button inside page) */}
        <section id="support-section" className="bg-[#f8fafc] pb-20 pt-4">
          <div className="mx-auto max-w-6xl px-6 lg:px-8">
            <div className="rounded-3xl bg-gradient-to-br from-[#122344] via-[#1c3566] to-[#375896] p-8 sm:p-12 text-white shadow-lg flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-200">
                  {settings.supportEyebrow}
                </p>
                <h2 className="mt-2 font-serif-hero text-2xl sm:text-3xl font-bold text-white">
                  {settings.supportTitle}
                </h2>
                <p className="mt-2 text-sm sm:text-base text-blue-100 max-w-2xl">
                  {settings.supportDescription}
                </p>
              </div>
              <div className="shrink-0">
                <Link
                  to={settings.supportButtonUrl || "/contact"}
                  className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-xs sm:text-sm font-bold uppercase tracking-wider text-[#122344] shadow-md hover:bg-blue-50 transition-colors"
                >
                  <CheckCircle2 className="size-4 text-[#375896]" aria-hidden="true" />
                  <span>{settings.supportButtonText}</span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Video Tutorial Modal */}
        {activeVideo && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activeVideo.title}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-xs"
          >
            <div className="w-full max-w-3xl rounded-2xl bg-white p-5 sm:p-6 shadow-2xl space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-serif-hero text-xl font-bold text-[#0f172a]">
                    {activeVideo.title}
                  </h3>
                  {activeVideo.coverage && (
                    <p className="mt-1 text-xs sm:text-sm text-slate-600">
                      {activeVideo.coverage}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setActiveVideo(null)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                  aria-label="Close video"
                >
                  <X className="size-5" />
                </button>
              </div>
              <VideoPlayer url={activeVideo.video_url} title={activeVideo.title} />
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
