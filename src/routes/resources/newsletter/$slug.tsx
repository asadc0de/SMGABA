import { createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { NewsletterIssueView } from "@/components/newsletter/NewsletterIssueView";
import { getNewsletterEditionBySlug } from "@/lib/newsletter.server";

export const Route = createFileRoute("/resources/newsletter/$slug")({
  validateSearch: (search: Record<string, unknown>): { preview?: boolean } => ({
    ...(search?.["preview"] === "true" || search?.["preview"] === true
      ? { preview: true }
      : {}),
  }),
  loaderDeps: ({ search }) => ({ preview: Boolean(search.preview) }),
  loader: async ({ params, deps }) => {
    const adminPassword =
      typeof window !== "undefined"
        ? sessionStorage.getItem("smg_tools_admin_pw") ||
          localStorage.getItem("smg_tools_admin_pw") ||
          undefined
        : undefined;

    return getNewsletterEditionBySlug({
      data: {
        slug: params.slug,
        preview: deps.preview,
        adminPassword,
      },
    });
  },
  head: ({ loaderData }) => {
    const ed = loaderData?.edition;
    if (!ed) {
      return {
        meta: [{ title: "Newsletter Edition Not Found | SMG ABA" }],
      };
    }
    return {
      meta: [
        { title: ed.seo_title || `${ed.title} — ${ed.issue_label} | SMG ABA` },
        { name: "description", content: ed.seo_description || ed.subtitle },
        { property: "og:title", content: ed.seo_title || ed.title },
        { property: "og:description", content: ed.seo_description || ed.subtitle },
        {
          property: "og:image",
          content: ed.social_image_url || ed.cover_image_url || "/images/newsletter/fugio-smg-coin.jpg",
        },
      ],
      links: ed.canonical_url
        ? [{ rel: "canonical", href: ed.canonical_url }]
        : undefined,
    };
  },
  component: NewsletterIssuePage,
});

function NewsletterIssuePage() {
  const { edition, questions, isPreview } = Route.useLoaderData();

  if (!edition) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center px-6 py-24 text-center">
          <div className="max-w-md">
            <h1 className="font-newsletter-display text-3xl font-bold text-[#375896]">
              Newsletter Edition Not Found
            </h1>
            <p className="mt-3 text-sm text-muted-foreground">
              This edition may be a draft or may have been moved. Browse our published
              quarterly issues in the archive.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Link
                to="/resources/newsletter"
                className="rounded-full bg-[#375896] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#2c477a]"
              >
                View Archive
              </Link>
              <Link
                to="/resources"
                className="rounded-full border border-border px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-foreground hover:bg-muted"
              >
                Back to Resources
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f3f4f6]">
      <Header />
      <main>
        <NewsletterIssueView
          edition={edition}
          questions={questions}
          isPreview={isPreview}
        />
      </main>
      <Footer />
    </div>
  );
}
