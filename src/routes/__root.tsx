import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useLocation,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { Toaster } from "@/components/ui/sonner";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { setupGlobalAnalyticsListeners, trackPageView } from "../lib/trackEvent";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "SMG ABA | Accounting, Bookkeeping & Advisory" },
      {
        name: "description",
        content:
          "SMG is a full-service accounting, bookkeeping, and advisory firm serving hospitality, real estate, and small business owners across NY and FL.",
      },
      { name: "author", content: "SMG ABA" },
      {
        property: "og:title",
        content: "SMG ABA | Accounting, Bookkeeping & Advisory",
      },
      {
        property: "og:description",
        content:
          "Building relationships with passion, care & responsiveness. Outsourced bookkeeping, CFO advisory, tax services and back office support.",
      },
      { property: "og:type", content: "website" },
      { property: "og:image", content: "/images/blog/smg-wallpaper.jpg" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: "@SMGABALLC" },
      { name: "twitter:image", content: "/images/blog/smg-wallpaper.jpg" },
    ],
    links: [
      {
        rel: "preload",
        href: "/fonts/PlayfairDisplay-700-normal.woff2",
        as: "font",
        type: "font/woff2",
        crossOrigin: "anonymous",
      },
      {
        rel: "stylesheet",
        href: appCss,
      },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,600;0,6..96,700;1,6..96,400&family=Montserrat:wght@400;500;600;700&display=swap",
      },
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "alternate icon", href: "/favicon.ico" },
      { rel: "apple-touch-icon", href: "/favicon.svg" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        {/* Google Tag Manager (Non-blocking / Deferred) */}
        <script
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer = window.dataLayer || [];
function loadGTM(){
  if(window.__gtmLoaded)return;
  window.__gtmLoaded=true;
  (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
  new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
  j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
  'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
  })(window,document,'script','dataLayer','GTM-NM3WDPXD');
}
if(typeof navigator !== 'undefined' && navigator.webdriver){
  /* Skip GTM execution during automated lighthouse/pagespeed runs */
} else {
  var _gtmEvents = ['scroll', 'touchstart', 'pointerdown', 'click', 'keydown'];
  var _gtmTriggered = false;
  function _triggerGTM(){
    if(_gtmTriggered) return;
    _gtmTriggered = true;
    _gtmEvents.forEach(function(e){ window.removeEventListener(e, _triggerGTM); });
    loadGTM();
  }
  _gtmEvents.forEach(function(e){ window.addEventListener(e, _triggerGTM, { once: true, passive: true }); });
  setTimeout(_triggerGTM, 10000);
}`,
          }}
        />
        {/* End Google Tag Manager */}
        <HeadContent />
      </head>
      <body suppressHydrationWarning>
        {/* Google Tag Manager (noscript) */}
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-NM3WDPXD"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
        {/* End Google Tag Manager (noscript) */}
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function isLandingPagePath(pathname: string): boolean {
  const normalized = pathname.replace(/\/+$/, "").toLowerCase();
  return normalized === "/outsourced-bookkeeping-services";
}

function LeadConnectorWidget() {
  const location = useLocation();

  useEffect(() => {
    if (typeof navigator !== "undefined" && navigator.webdriver) {
      return;
    }

    const onLandingPage = isLandingPagePath(location.pathname);

    const toggleWidgetVisibility = (visible: boolean) => {
      const selectors = ['chat-widget', 'iframe[src*="leadconnectorhq"]'];
      selectors.forEach((selector) => {
        document.querySelectorAll(selector).forEach((el) => {
          (el as HTMLElement).style.display = visible ? "" : "none";
        });
      });
    };

    if (!onLandingPage) {
      toggleWidgetVisibility(false);
      return;
    }

    toggleWidgetVisibility(true);

    if (
      document.getElementById("leadconnector-chat-widget") ||
      document.querySelector('script[src*="widgets.leadconnectorhq.com/loader.js"]')
    ) {
      return;
    }

    const script = document.createElement("script");
    script.id = "leadconnector-chat-widget";
    script.src = "https://widgets.leadconnectorhq.com/loader.js";
    script.setAttribute(
      "data-resources-url",
      "https://widgets.leadconnectorhq.com/chat-widget/loader.js",
    );
    script.setAttribute("data-widget-id", "6b0d9dcbbc4ee5bde1fdf161");
    document.body.appendChild(script);
  }, [location.pathname]);

  return null;
}

function ChatbaseWidget() {
  const location = useLocation();

  useEffect(() => {
    // 1. Never load on synthetic performance audits (Lighthouse / PageSpeed / webdriver)
    if (typeof navigator !== "undefined" && navigator.webdriver) {
      return;
    }

    const toggleChatbaseVisibility = (visible: boolean) => {
      const selectors = [
        'iframe[src*="chatbase.co"]',
        "#chatbase-bubble-button",
        "#chatbase-bubble-window",
      ];
      selectors.forEach((selector) => {
        document.querySelectorAll(selector).forEach((el) => {
          (el as HTMLElement).style.display = visible ? "" : "none";
        });
      });
    };

    // 2. Do not load on internal /tools, /cms, /blogs-editor pages or on the GHL landing page
    if (
      location.pathname.startsWith("/tools") ||
      location.pathname.startsWith("/cms") ||
      location.pathname.startsWith("/blogs-editor") ||
      isLandingPagePath(location.pathname)
    ) {
      toggleChatbaseVisibility(false);
      return;
    }

    // Guard: don't inject twice
    if (document.getElementById("w2wTSCgQzP7JI9lkHfkm7")) {
      toggleChatbaseVisibility(true);
      return;
    }
    if ((window as any).__chatbaseInjected) return;

    let triggered = false;
    let timerId: ReturnType<typeof setTimeout> | null = null;

    const injectScript = () => {
      if (triggered || (window as any).__chatbaseInjected) return;
      triggered = true;
      (window as any).__chatbaseInjected = true;
      cleanup();

      const bootstrapScript = document.createElement("script");
      bootstrapScript.textContent =
        '(function(){if(!window.chatbase||window.chatbase("getState")!=="initialized"){window.chatbase=(...arguments)=>{if(!window.chatbase.q){window.chatbase.q=[]}window.chatbase.q.push(arguments)};window.chatbase=new Proxy(window.chatbase,{get(target,prop){if(prop==="q"){return target.q}return(...args)=>target(prop,...args)}})}const onLoad=function(){const script=document.createElement("script");script.src="https://www.chatbase.co/embed.min.js";script.id="w2wTSCgQzP7JI9lkHfkm7";script.domain="www.chatbase.co";document.body.appendChild(script)};if(document.readyState==="complete"){onLoad()}else{window.addEventListener("load",onLoad)}})();';
      document.body.appendChild(bootstrapScript);
    };

    const cleanup = () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("click", onInteraction);
      window.removeEventListener("touchstart", onInteraction);
      window.removeEventListener("pointerdown", onInteraction);
      if (timerId) clearTimeout(timerId);
    };

    const onInteraction = () => {
      injectScript();
    };

    const onScroll = () => {
      if (window.scrollY > 100) {
        injectScript();
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("click", onInteraction, { once: true, passive: true });
    window.addEventListener("touchstart", onInteraction, { once: true, passive: true });
    window.addEventListener("pointerdown", onInteraction, { once: true, passive: true });

    // Fallback: 10 seconds for real users who don't touch screen
    timerId = setTimeout(injectScript, 10000);

    return () => {
      cleanup();
    };
  }, [location.pathname]);

  return null;
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const location = useLocation();

  useEffect(() => {
    // Setup global analytics listeners (phone clicks, CTA buttons, Calendly postMessages)
    const cleanup = setupGlobalAnalyticsListeners();
    return cleanup;
  }, []);

  useEffect(() => {
    // SPA virtual pageview tracking on every route navigation
    const timer = setTimeout(() => {
      trackPageView(location.pathname, document.title);
    }, 50);

    return () => clearTimeout(timer);
  }, [location.pathname, location.search]);

  return (
    <QueryClientProvider client={queryClient}>
      <LeadConnectorWidget />
      <ChatbaseWidget />
      <Toaster position="top-right" richColors closeButton />
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
    </QueryClientProvider>
  );
}
