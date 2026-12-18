export type NewsletterSectionType =
  | "editorial_intro"
  | "trends_kpi"
  | "tax_watch"
  | "advisory_table"
  | "tech_pillars"
  | "monthly_scorecard"
  | "industry_iq"
  | "business_pulse"
  | "checklist"
  | "events_community"
  | "sources_notes"
  | "custom_article";

export interface NewsletterCardItem {
  id: string;
  badge?: string;
  title: string;
  subtitle?: string;
  description: string;
}

export interface NewsletterComparisonRow {
  metric: string;
  before: string;
  after: string;
}

export interface NewsletterLinkItem {
  label: string;
  url: string;
}

export interface NewsletterPollOption {
  id: string;
  label: string;
}

export interface NewsletterSection {
  id: string;
  type: NewsletterSectionType;
  numberLabel: string;
  navLabel: string;
  heading: string;
  subheading?: string;
  introParagraphs?: string[];
  bodyParagraphs?: string[];
  bullets?: string[];
  bulletHeading?: string;
  cards?: NewsletterCardItem[];
  sidebarBox?: {
    eyebrow?: string;
    heading: string;
    paragraphs?: string[];
    bullets?: string[];
    tableTitle?: string;
    tableSubtitle?: string;
    tableIntro?: string;
    tableRows?: NewsletterComparisonRow[];
  };
  deltaCards?: Array<{
    label: string;
    value: string;
    detail: string;
    tone: "positive" | "negative" | "neutral";
  }>;
  deltaFootnote?: string;
  callout?: {
    title?: string;
    text: string;
  };
  takeaway?: {
    title: string;
    text: string;
  };
  ctaButton?: {
    label: string;
    url: string;
  };
  sources?: NewsletterLinkItem[];
  sourceNote?: string;
  cautionNote?: string;
  // Interactive Quiz config (section 07)
  quizConfig?: {
    defaultIndustryLabel: string;
    selectLabel: string;
    instructionText: string;
    revealButtonText: string;
    retryButtonText: string;
  };
  // Interactive Survey config (section 08)
  surveyConfig?: {
    pollTitle: string;
    pollPrompt: string;
    pollOptions: NewsletterPollOption[];
    cornerTitle: string;
    cornerPrompt: string;
    cornerPlaceholder: string;
    ctaHeading: string;
    ctaSubtext: string;
    ctaButtonText: string;
    privacyNotice: string;
    privacyLinkText: string;
    privacyLinkUrl: string;
    confirmationText: string;
    nextEditionCalloutTitle: string;
    nextEditionCalloutText: string;
  };
  // Events & Community config (section 10)
  eventsConfig?: {
    communityImageUrl?: string;
    communityImageAlt?: string;
    communityTitle: string;
    communityText: string;
    webinarEyebrow: string;
    webinarTitle: string;
    webinarDateDisplay: string;
    webinarPresenters: string;
    webinarPartnerLabel?: string;
    webinarDescription: string;
    webinarRegistrationUrl: string;
    webinarFallbackUrl: string;
    webinarExpiryIso: string; // e.g., 2026-12-15T15:00:00-05:00
    webinarRecordingUrl?: string;
    webinarCtaText: string;
    connectText: string;
    connectCtaText: string;
    connectUrl: string;
  };
  // Sources & Disclaimer config (section 11)
  sourcesConfig?: {
    leadNote: string;
    sourceEntries: Array<{
      category: string;
      text: string;
      links?: NewsletterLinkItem[];
    }>;
    closingNote: string;
    disclaimerTitle: string;
    disclaimerText: string;
  };
}

export interface NewsletterQuizChoice {
  id: "A" | "B" | "C" | "D";
  text: string;
}

export interface NewsletterQuizQuestion {
  id: string;
  edition_id: string;
  sort_order: number;
  industry_label: string;
  question: string;
  choices: NewsletterQuizChoice[];
  correct_choice_id: "A" | "B" | "C" | "D";
  explanation: string;
  metric_definition?: string;
  population_geography?: string;
  observation_year?: string;
  source_title: string;
  source_url: string;
  enabled: boolean;
}

export interface NewsletterEdition {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  eyebrow: string;
  volume: string;
  issue_number: string;
  issue_label: string;
  publish_date: string;
  cover_image_url: string;
  cover_image_alt: string;
  cover_caption: string;
  footer_tagline: string;
  status: "draft" | "published" | "archived";
  seo_title: string;
  seo_description: string;
  canonical_url: string;
  social_image_url: string;
  pdf_url?: string;
  sections: NewsletterSection[];
  created_at?: string;
  updated_at?: string;
}

export const INAUGURAL_EDITION_ID = "vol-01-issue-01-december-2026";
export const INAUGURAL_EDITION_SLUG = "december-2026";

export const INAUGURAL_EDITION: NewsletterEdition = {
  id: INAUGURAL_EDITION_ID,
  slug: INAUGURAL_EDITION_SLUG,
  title: "MIND YOUR BUSINESS",
  subtitle: "Knowledge matters. Better decisions build stronger businesses.",
  eyebrow: "A FRESH PERSPECTIVE FOR BUSINESS OWNERS",
  volume: "01",
  issue_number: "01",
  issue_label: "Inaugural Issue | December 2026",
  publish_date: "2026-12-01",
  cover_image_url: "/images/newsletter/fugio-smg-coin.jpg",
  cover_image_alt:
    "Commemorative copper coin artwork showing the 1787 Fugio cent obverse with sundial and Mind Your Business motto alongside a custom SMG Accountants, Bookkeepers & Advisors reverse.",
  cover_caption: "Commemorative artwork inspired by the historic 1787 Fugio cent.",
  footer_tagline: "Building Relationships with Passion, Care & Responsiveness.",
  status: "published",
  seo_title: "Mind Your Business — Inaugural Issue (December 2026) | SMG ABA",
  seo_description:
    "SMG's quarterly business intelligence publication: 2027 outlook, year-end tax planning, margin advisory, AI in bookkeeping, Industry IQ Challenge, and Business Pulse.",
  canonical_url: "https://www.smgaba.com/resources/newsletter/december-2026",
  social_image_url: "/images/newsletter/fugio-smg-coin.jpg",
  pdf_url: "",
  sections: [
    {
      id: "from-smg",
      type: "editorial_intro",
      numberLabel: "01 / FROM SMG",
      navLabel: "01 From SMG",
      heading: "A historic message. A modern purpose.",
      subheading: "In 1787, the Fugio cent carried an unmistakable instruction:",
      introParagraphs: [
        "“Mind Your Business.” Its sundial and the word Fugio, “I flee,” evoke a second message: time is passing, and how we use it matters. The coin is historically associated with Benjamin Franklin and the practical virtues of industry and responsibility.",
        "That spirit inspired the name of our new quarterly publication. Running a business today demands more than keeping the books and meeting deadlines. Owners must watch costs, understand trends, build strong teams, navigate changing rules and decide where to invest attention.",
        "Mind Your Business is designed to share useful knowledge in plain language, not simply to report what is new, but to help translate developments into better business decisions.",
      ],
      sidebarBox: {
        eyebrow: "OUR EDITORIAL PROMISE",
        heading: "One insight.\nOne decision.\nOne stronger business.",
        paragraphs: [
          "Each issue blends business trends, tax updates, technology, advisory guidance, SMG perspectives and ways to learn from one another.",
          "Our business features include an SMG Business Takeaway: what to know, why it matters and what to consider next.",
        ],
      },
      callout: {
        title: "Why the coin?",
        text: "The commemorative SMG reverse connects a centuries-old reminder to be diligent and productive with our commitment to informed business ownership today.",
      },
    },
    {
      id: "business-trends",
      type: "trends_kpi",
      numberLabel: "02 / BUSINESS TRENDS & INSIGHTS",
      navLabel: "02 Business Trends",
      heading: "2027 outlook: plan for pressure, not predictions.",
      introParagraphs: [
        "As 2026 winds down, business owners face continued pressure from labor costs, operating expenses, taxes and uncertain growth conditions. Rather than predicting one economic outcome, build a budget that can adapt as business conditions change.",
      ],
      cards: [
        {
          id: "nfib-optimism",
          badge: "97.8",
          title: "Small-business optimism",
          description: "NFIB index, October 2026",
        },
        {
          id: "labor-challenges",
          badge: "25%",
          title: "Labor challenges",
          description:
            "Share identifying labor quality or availability as top operating problem",
        },
        {
          id: "build-scenarios",
          badge: "2027",
          title: "Build scenarios",
          description: "Create a base, upside and downside operating plan",
        },
      ],
      bodyParagraphs: [
        "A strong budget is not a once-a-year exercise. Compare actual results with your budget each month, investigate meaningful differences and update forecasts when sales, costs or cash flow expectations change.",
        "Consider how higher labor costs, slower customer payments or changing demand would affect your business. Understanding fixed and variable costs, along with your break-even revenue (the sales needed to cover those costs), can help guide pricing, hiring and investment decisions.",
      ],
      takeaway: {
        title: "SMG Business Takeaway",
        text: "Before finalizing your 2027 budget, test revenue growth, labor costs and cash collection assumptions. Review performance monthly, identify significant variances and adjust your plan before small issues become larger problems.",
      },
      sources: [
        {
          label: "NFIB, October 2026 Small Business Economic Trends (released November 10, 2026)",
          url: "https://www.nfib.com/news/analysis/small-business-optimism-remains-steady-in-october-and-uncertainty-drops/",
        },
      ],
    },
    {
      id: "tax-watch",
      type: "tax_watch",
      numberLabel: "03 / TAX & REGULATORY WATCH",
      navLabel: "03 Tax Watch",
      heading: "Your 2026 tax-planning window is still open.",
      introParagraphs: [
        "Tax returns document what happened; year-end planning can influence what happens next. For many businesses, decisions about equipment, retirement plans, owner compensation, accounting methods and estimated payments deserve attention before December 31.",
      ],
      subheading: "Three issues worth reviewing now",
      cards: [
        {
          id: "depreciation",
          badge: "1.",
          title: "Depreciation and investment.",
          description:
            "For tax years beginning in 2026, the federal Section 179 deduction limit is $2.56 million, subject to phaseout once eligible purchases exceed $4.09 million. Certain qualifying property may also be eligible for 100% bonus depreciation under applicable acquisition and placed-in-service rules.",
        },
        {
          id: "entity-planning",
          badge: "2.",
          title: "Entity and owner planning.",
          description:
            "Review reasonable compensation, distributions, retirement contributions, estimated tax payments and applicable pass-through deductions before assuming one strategy fits every entity.",
        },
        {
          id: "info-reporting",
          badge: "3.",
          title: "Information reporting.",
          description:
            "The 2026 Form 1099-NEC threshold is generally $2,000 for covered payments to nonemployees, subject to reporting exceptions and special rules. Review vendor records and confirm that applicable W-9 documentation is complete before year-end.",
        },
      ],
      sidebarBox: {
        eyebrow: "YEAR-END CONVERSATION STARTER",
        heading: "Before December 31",
        paragraphs: ["Have you reviewed:"],
        bullets: [
          "Capital expenditures and timing?",
          "Projected taxable income?",
          "Owner payroll and distributions?",
          "Retirement plan options?",
          "Contractor/vendor reporting?",
        ],
      },
      bodyParagraphs: [
        "Tax elections, eligibility, state treatment and effective dates vary. A deduction does not automatically make a purchase economically wise; cash flow and business need should still drive investment.",
      ],
      takeaway: {
        title: "SMG Business Takeaway",
        text: "Ask your tax advisor to prepare a 2026 projection while planning decisions are still actionable, not after the year has closed.",
      },
      sources: [
        {
          label: "IRS Publication 946",
          url: "https://www.irs.gov/publications/p946",
        },
        {
          label: "IRS 2026 inflation adjustments",
          url: "https://www.irs.gov/irb/2025-45_IRB",
        },
        {
          label: "IRS 1099 reporting guidance",
          url: "https://www.irs.gov/forms-pubs/about-form-1099",
        },
      ],
    },
    {
      id: "business-advisory",
      type: "advisory_table",
      numberLabel: "04 / BUSINESS ADVISORY",
      navLabel: "04 Business Advisory",
      heading: "Revenue can grow while profitability shrinks.",
      introParagraphs: [
        "More sales do not always mean a healthier business. When labor, materials, occupancy or overhead costs increase faster than revenue, a business can grow while earning less profit.",
      ],
      bulletHeading: "Ask better questions of your numbers",
      bullets: [
        "Which products, services, customers or jobs generate the strongest margins?",
        "Are price increases keeping pace with labor and vendor costs?",
        "Is cash tied up in inventory, unbilled work or overdue receivables?",
        "What does cash flow look like after debt payments, taxes and capital spending?",
      ],
      deltaCards: [
        {
          label: "Revenue growth",
          value: "+20%",
          detail: "$3.0M → $3.6M",
          tone: "positive",
        },
        {
          label: "Net profit decline",
          value: "−16%",
          detail: "$300K → $252K",
          tone: "negative",
        },
      ],
      deltaFootnote: "Illustrative figures using consistent net profit definitions.",
      sidebarBox: {
        eyebrow: "ILLUSTRATIVE EXAMPLE",
        heading: "Sales increased. Profit declined.",
        tableIntro:
          "A business increases annual revenue from $3 million to $3.6 million. However, its net profit margin falls from 10% to 7%.",
        tableRows: [
          { metric: "Revenue", before: "$3,000,000", after: "$3,600,000" },
          { metric: "Net margin", before: "10%", after: "7%" },
          { metric: "Net profit", before: "$300,000", after: "$252,000" },
        ],
      },
      bodyParagraphs: [
        "Despite a 20% increase in revenue, the business earned $48,000 less in annual net profit.",
        "Accurate bookkeeping provides the foundation for understanding these changes. Timely, accurate and complete monthly financial reporting, proper expense classification and consistent accounting practices help owners identify unfavorable trends, understand the true cost of doing business and make informed decisions.",
      ],
      takeaway: {
        title: "SMG Business Takeaway",
        text: "Review revenue and profit margins together. Identify one area where costs are rising faster than sales, then establish a measurable improvement target and monthly review date.",
      },
    },
    {
      id: "technology-innovation",
      type: "tech_pillars",
      numberLabel: "05 / TECHNOLOGY & INNOVATION",
      navLabel: "05 Tech & AI",
      heading: "AI that supports compliance, documentation and smarter payroll.",
      introParagraphs: [
        "Artificial intelligence is becoming a practical business tool. The opportunity is not to eliminate the financial controls and professional oversight that owners rely upon, but to strengthen the systems around them.",
      ],
      cards: [
        {
          id: "audit-ready",
          badge: "01",
          title: "Audit-ready records",
          description:
            "Modern document management can capture receipts and invoices, attach backup to transactions, flag missing documents, control access and make records easier to retrieve during tax and financial examinations.",
        },
        {
          id: "connected-payroll",
          badge: "02",
          title: "Connected payroll",
          description:
            "Integrations among payroll, timekeeping, benefits, retirement and HR systems can reduce re-entry and help identify unusual overtime, missed approvals and inconsistent employee data.",
        },
        {
          id: "management-insight",
          badge: "03",
          title: "Management insight",
          description:
            "AI-assisted reporting can help surface changes in labor patterns, process bottlenecks and unusual trends so managers can investigate and act sooner.",
        },
      ],
      callout: {
        title: "Important distinction:",
        text: "Digital document management can support audit readiness, but no software guarantees compliance. Retention schedules, complete source records, secure access and human review are still necessary.",
      },
      subheading: "What SMG believes",
      bodyParagraphs: [
        "Accurate bookkeeping, reconciliations and professional oversight remain foundational. Technology should make supporting evidence easier to find, payroll operations more dependable and decisions more informed, without sacrificing accuracy or accountability.",
      ],
      takeaway: {
        title: "SMG Business Takeaway",
        text: "Start with a documentation audit: can your team quickly find the supporting invoice, receipt and approval for a material transaction from six months ago?",
      },
    },
    {
      id: "smg-perspectives",
      type: "monthly_scorecard",
      numberLabel: "06 / SMG PERSPECTIVES",
      navLabel: "06 SMG Perspectives",
      heading: "The five numbers an owner should review every month.",
      subheading: "An editorial perspective from SMG’s advisory team",
      introParagraphs: [
        "Business owners do not need fifty disconnected metrics. A focused monthly scorecard can reveal changes in profitability, cash flow and operating efficiency, especially when results are compared with prior periods, budgets and relevant performance targets.",
      ],
      cards: [
        {
          id: "gross-margin",
          badge: "01",
          title: "Gross margin",
          description: "Do direct costs leave enough room to support the business?",
        },
        {
          id: "net-margin",
          badge: "02",
          title: "Net margin",
          description: "How much profit remains after all expenses?",
        },
        {
          id: "operating-cash-flow",
          badge: "03",
          title: "Operating cash flow",
          description: "Is the business generating cash from its regular operations?",
        },
        {
          id: "receivables-aging",
          badge: "04",
          title: "Receivables aging",
          description:
            "Which customer balances are overdue, and how long have they been outstanding?",
        },
        {
          id: "labor-cost-pct",
          badge: "05",
          title: "Labor cost % of revenue",
          description:
            "Are total labor costs, including wages, employer payroll taxes and benefits, growing in line with revenue?",
        },
        {
          id: "key-driver",
          badge: "+",
          title: "Your key driver",
          description:
            "Choose an industry-specific KPI: restaurant prime cost, construction job profitability, retail inventory turnover or professional-services billable utilization.",
        },
      ],
      bodyParagraphs: [
        "The value is not in tracking more numbers. Select metrics relevant to your business and operating model. Compare results with prior months, budgets, internal targets and relevant industry benchmarks. Investigate significant differences and decide what action is needed.",
      ],
      takeaway: {
        title: "SMG Business Takeaway",
        text: "Speak with your SMG accounting team about establishing a consistent monthly financial review. Track relevant metrics, investigate meaningful variances and assign clear follow-up actions.",
      },
    },
    {
      id: "industry-iq",
      type: "industry_iq",
      numberLabel: "07 / INTERACTIVE • KNOW YOUR NUMBERS",
      navLabel: "07 Industry IQ",
      heading: "Industry IQ Challenge",
      introParagraphs: [
        "How well do you know the financial performance of businesses like yours? Choose your industry. The question and comparison change based on your selection.",
      ],
      quizConfig: {
        defaultIndustryLabel: "Restaurants & hospitality",
        selectLabel: "Select an industry",
        instructionText: "Choose an answer, then reveal the sourced comparison.",
        revealButtonText: "Reveal answer",
        retryButtonText: "Try another industry",
      },
      cautionNote:
        "Benchmark caution: these are source-specific observations, including several publicly traded company sector aggregates. They are not universal industry standards or operating targets. Compare only with peers of similar size, geography and operating model.",
    },
    {
      id: "business-pulse",
      type: "business_pulse",
      numberLabel: "08 / INTERACTIVE • THE BUSINESS PULSE",
      navLabel: "08 Business Pulse",
      heading: "What’s keeping owners up at night?",
      introParagraphs: [
        "Good business advice starts by listening. Tell us what concerns you and what you would tackle if you had more time.",
      ],
      surveyConfig: {
        pollTitle: "The Business Pulse",
        pollPrompt: "As an owner, what’s the one thing that keeps you up at night?",
        pollOptions: [
          { id: "cash_flow", label: "Cash flow and financial uncertainty" },
          { id: "hiring_retaining", label: "Hiring and retaining employees" },
          { id: "growth_control", label: "Growth without losing control" },
          { id: "rising_costs", label: "Rising costs and margins" },
          { id: "too_little_time", label: "Too little time" },
        ],
        cornerTitle: "The Owner’s Corner",
        cornerPrompt: "“If I had more time, the first thing I would fix in my business is…”",
        cornerPlaceholder:
          "A process, a people issue, a reporting gap or a growth opportunity.",
        ctaHeading: "Your perspective matters.",
        ctaSubtext:
          "Help us understand the challenges that matter most to business owners and shape future editions of Mind Your Business.",
        ctaButtonText: "SHARE YOUR PERSPECTIVE",
        privacyNotice:
          "We use your responses to inform future newsletter topics and may share aggregate findings. Please do not include confidential personal or business information.",
        privacyLinkText: "Privacy Policy",
        privacyLinkUrl: "/privacy-policy",
        confirmationText: "Thank you for sharing your perspective.",
        nextEditionCalloutTitle: "Next edition:",
        nextEditionCalloutText:
          "You asked. SMG answers. Your feedback will help shape future editions of Mind Your Business. We plan to share collective insights and address common business challenges without identifying individual respondents.",
      },
    },
    {
      id: "readiness-checklist",
      type: "checklist",
      numberLabel: "09 / 2027 OWNER READINESS CHECKLIST",
      navLabel: "09 2027 Checklist",
      heading: "Six decisions to make before the new year.",
      introParagraphs: [
        "A stronger 2027 plan starts with reliable financial records, realistic forecasts and timely preparation. Use these six actions to strengthen your business before the year closes.",
      ],
      cards: [
        {
          id: "reforecast-labor",
          badge: "01",
          title: "Reforecast labor",
          description:
            "Review wages, staffing, overtime, employer payroll taxes and benefits. Understand how total labor costs affect profitability.",
        },
        {
          id: "pressure-test-pricing",
          badge: "02",
          title: "Pressure-test pricing",
          description:
            "Compare pricing with direct costs and product, customer or project profitability. Identify where rising expenses are reducing margins.",
        },
        {
          id: "protect-cash",
          badge: "03",
          title: "Protect cash",
          description:
            "Build a rolling 13-week cash forecast and establish a liquidity reserve appropriate for your business.",
        },
        {
          id: "year-end-records",
          badge: "04",
          title: "Prepare year-end records",
          description:
            "Review reconciliations, receivables, payables, inventory, liabilities and material transactions. Resolve open items and maintain supporting documents, record retention, approval controls and appropriate access permissions.",
        },
        {
          id: "refresh-compliance",
          badge: "05",
          title: "Refresh compliance",
          description:
            "Review payroll reporting, contractor classifications, applicable labor and sales tax requirements, W-9 records and 1099 reporting readiness with qualified advisors.",
        },
        {
          id: "monthly-reporting",
          badge: "06",
          title: "Establish monthly reporting",
          description:
            "Set a consistent monthly financial close and reporting schedule. Review cash flow, margins, receivables, labor costs and one relevant industry KPI.",
        },
      ],
      takeaway: {
        title: "SMG Business Takeaway",
        text: "Prioritize three actions for your 2027 plan, assign each an accountable owner and set a completion date. Prepare records before year-end and complete final reconciliations and closing procedures after the period ends.",
      },
    },
    {
      id: "events-community",
      type: "events_community",
      numberLabel: "10 / EVENTS & WHAT COMES NEXT",
      navLabel: "10 Events",
      heading: "Learn together. Give back. Grow with intention.",
      introParagraphs: [
        "At SMG, events are not only about education. They are also about community, collaboration and showing up with purpose.",
      ],
      eventsConfig: {
        communityImageUrl: "/images/newsletter/smg-food-drive-2026.png",
        communityImageAlt:
          "SMG Thanksgiving Food Drive collage showing canned goods and non-perishable donations collected by SMG's New York and Florida offices for Island Harvest Food Bank.",
        communityTitle: "SMG Food Drive",
        communityText:
          "Giving back is part of who we are at SMG. Through our Thanksgiving Food Drive, our New York office donated 550 pounds of food to Island Harvest Food Bank, surpassing our 300-pound goal, while our Florida office collected more than 176 food items.",
        webinarEyebrow: "UPCOMING WEBINAR",
        webinarTitle: "Before You Sign: The Lease That Can Make or Break Your Business",
        webinarDateDisplay: "Tuesday, December 15, 2026 | 2:00–3:00 PM ET",
        webinarPresenters: "Gregory Scotto, CPA (SMG) and Jason Dunietz (Helbraun Levey)",
        webinarPartnerLabel: "HELBRAUN LEVEY × SMG",
        webinarDescription:
          "A commercial lease is more than a commitment to a location. Its terms can affect cash flow, operating costs, growth opportunities and long-term profitability. Our upcoming discussion explores key financial and legal considerations business owners should understand before signing.",
        webinarRegistrationUrl: "https://smgaba.com/webinar-before-you-sign-lease",
        webinarFallbackUrl: "https://smgaba.com/events",
        webinarExpiryIso: "2026-12-15T15:00:00-05:00",
        webinarRecordingUrl: "",
        webinarCtaText: "RESERVE YOUR SPOT",
        connectText:
          "Have a business challenge or a topic you would like us to explore in a future edition of Mind Your Business? We would like to hear from you.",
        connectCtaText: "CONNECT WITH SMG",
        connectUrl: "/contact",
      },
    },
    {
      id: "sources-notes",
      type: "sources_notes",
      numberLabel: "11 / SOURCES & EDITORIAL NOTES",
      navLabel: "11 Sources",
      heading: "Sources and publication notes",
      sourcesConfig: {
        leadNote:
          "Historical coin: The design is Fugio-inspired; SMG reverse is a concept illustration.",
        sourceEntries: [
          {
            category: "Economic data:",
            text: "NFIB October 2026 Small Business Economic Trends.",
            links: [
              {
                label: "NFIB October 2026 report",
                url: "https://www.nfib.com/news/analysis/small-business-optimism-remains-steady-in-october-and-uncertainty-drops/",
              },
            ],
          },
          {
            category: "Federal tax:",
            text: "IRS Publication 946; IRS 1099 reporting overview.",
            links: [
              { label: "IRS Publication 946", url: "https://www.irs.gov/publications/p946" },
              {
                label: "IRS 2026 inflation adjustments",
                url: "https://www.irs.gov/irb/2025-45_IRB",
              },
              {
                label: "IRS information reporting",
                url: "https://www.irs.gov/forms-pubs/about-form-1099",
              },
            ],
          },
          {
            category: "Hospitality:",
            text: "National Restaurant Association 2025 data analysis.",
            links: [
              {
                label: "Restaurant Association 2025 analysis",
                url: "https://restaurant.org/research-and-media/research/restaurant-economic-insights/analysis-commentary/restaurant-labor-costs-are-well-above-historical-averages/",
              },
            ],
          },
          {
            category: "Legal:",
            text: "Clio 2026 Legal Trends KPIs.",
            links: [
              {
                label: "Clio 2026 Legal Trends",
                url: "https://www.clio.com/about/press/2026-legal-trends-report/",
              },
            ],
          },
          {
            category: "Automotive:",
            text: "NADA 2025 Annual Financial Profile.",
            links: [
              {
                label: "NADA Data 2025 full-year report",
                url: "https://www.nada.org/nada/newsdata/nada-data",
              },
            ],
          },
          {
            category: "Retail, construction, healthcare, professional services and machinery:",
            text: "NYU Stern, US public-company industry margins, January 2026.",
            links: [
              {
                label: "NYU Stern January 2026 sector margins",
                url: "https://pages.stern.nyu.edu/~adamodar/New_Home_Page/datafile/margin.html",
              },
            ],
          },
        ],
        closingNote:
          "These public-company sector figures are illustrative comparisons, not small-business norms or operating targets.",
        disclaimerTitle: "Editorial disclaimer",
        disclaimerText:
          "This publication is intended for general educational purposes and does not constitute specific accounting, tax, legal or financial advice. Business circumstances and applicable requirements may vary. Readers should consult their professional advisors before making decisions based on this information. Industry benchmarks are illustrative and may use different definitions across sources.",
      },
    },
    {
      id: "trump-accounts-live",
      type: "custom_article",
      numberLabel: "12 / SPECIAL UPDATE",
      navLabel: "12 Trump Accounts",
      heading: "Trump Accounts Are Live: Claim and Activate Your Child’s Account",
      introParagraphs: [
        "The U.S. Treasury has automatically enrolled eligible children in Trump Accounts. However, a parent or guardian must still claim and activate the account through the official Trump Accounts app to manage it, make or receive contributions, and request any available federal seed contribution.",
        "A child generally qualifies if they have a valid Social Security number and remain under age 18 through December 31 of the year the account is established. The one-time $1,000 federal contribution has narrower requirements: the child must be a U.S. citizen born between January 1, 2025, and December 31, 2028, have a valid Social Security number, and the responsible adult must specifically elect the contribution.",
      ],
      bulletHeading: "How to claim and activate the account:",
      bullets: [
        "Visit TrumpAccounts.gov and follow the official link to download the app, or use TrumpAccount.com.",
        "Enter the parent or guardian’s information and the child’s legal name, Social Security number and date of birth.",
        "Verify your identity and relationship to the child. The verification process may require a government-issued ID and live selfie.",
        "Elect the $1,000 contribution if the child qualifies, submit the claim and complete the activation steps provided in the app or official email.",
      ],
      bodyParagraphs: [
        "Once claimed, family members, friends and employers may generally contribute up to a combined $5,000 per child annually.",
        "A timely development: SpaceX has announced a forward-looking commitment to contribute one newly issued Class A share to every “currently active” Trump Account, with Elon Musk pledging a matching number of shares. Distribution details and required approvals remain pending, so this should be presented as a potential benefit—not a guaranteed contribution.",
      ],
      callout: {
        title: "Security reminder:",
        text: "Initial activation emails should come only from no-reply@TrumpAccounts.Treasury.gov. Never provide passwords or one-time verification codes by email, text or phone.",
      },
      ctaButton: {
        label: "Claim or Activate a Trump Account",
        url: "https://trumpaccounts.gov/",
      },
      sources: [
        {
          label: "Internal Revenue Service",
          url: "https://www.irs.gov/trumpaccounts",
        },
        {
          label: "Trump Accounts (Form 4547 Support)",
          url: "https://trumpaccount.com/us/en/support/articles/form-4547/",
        },
        {
          label: "SpaceX Investor Relations",
          url: "https://ir.spacex.com/updates/releases-details/2026/SpaceX-to-Invest-in-the-Next-Generation-of-Americans-2026-r_LYQ5cH94/",
        },
      ],
    },
  ],
};

export const INAUGURAL_QUIZ_QUESTIONS: NewsletterQuizQuestion[] = [
  {
    id: "iq-01-restaurants",
    edition_id: INAUGURAL_EDITION_ID,
    sort_order: 1,
    industry_label: "Restaurants & hospitality",
    question:
      "Among full-service restaurant survey respondents, what was the median cost of salaries and wages, including benefits, as a percentage of 2024 sales?",
    choices: [
      { id: "A", text: "29.5%" },
      { id: "B", text: "32.0%" },
      { id: "C", text: "36.5%" },
      { id: "D", text: "43.5%" },
    ],
    correct_choice_id: "C",
    explanation:
      "The 2025 Restaurant Operations Data Abstract reports this median for full-service respondents. Compare like-for-like labor definitions and restaurant formats.",
    metric_definition: "Median salaries and wages, including benefits, as a % of sales",
    population_geography: "US full-service restaurant survey respondents",
    observation_year: "2024 sales (2025 analysis)",
    source_title: "National Restaurant Association — 2025 Restaurant Operations Data Abstract",
    source_url:
      "https://restaurant.org/research-and-media/research/restaurant-economic-insights/analysis-commentary/restaurant-labor-costs-are-well-above-historical-averages/",
    enabled: true,
  },
  {
    id: "iq-02-legal",
    edition_id: INAUGURAL_EDITION_ID,
    sort_order: 2,
    industry_label: "Legal services",
    question:
      "What share of an eight-hour lawyer workday was projected to be recorded as billable in Clio’s 2026 report?",
    choices: [
      { id: "A", text: "32%" },
      { id: "B", text: "42%" },
      { id: "C", text: "52%" },
      { id: "D", text: "62%" },
    ],
    correct_choice_id: "B",
    explanation:
      "About 3.4 hours per day. Utilization measures billable time, not invoicing or collections; this is a projection.",
    metric_definition: "Utilization rate (projected billable share of an 8-hour workday)",
    population_geography: "Legal professionals surveyed / analyzed by Clio",
    observation_year: "2026 projection",
    source_title: "Clio — 2026 Legal Trends Report",
    source_url: "https://www.clio.com/about/press/2026-legal-trends-report/",
    enabled: true,
  },
  {
    id: "iq-03-automotive",
    edition_id: INAUGURAL_EDITION_ID,
    sort_order: 3,
    industry_label: "Automotive dealerships",
    question:
      "According to NADA, how many light-duty vehicles did US franchised dealers sell in 2025?",
    choices: [
      { id: "A", text: "10.2 million" },
      { id: "B", text: "13.2 million" },
      { id: "C", text: "19.2 million" },
      { id: "D", text: "16.2 million" },
    ],
    correct_choice_id: "D",
    explanation:
      "This is national sales volume across 16,990 franchised dealers, not a target for a single dealership.",
    metric_definition: "Total US franchised dealer light-duty vehicle sales volume",
    population_geography: "United States (16,990 franchised dealers)",
    observation_year: "2025",
    source_title: "NADA — 2025 Annual Financial Profile",
    source_url: "https://www.nada.org/nada/newsdata/nada-data",
    enabled: true,
  },
  {
    id: "iq-04-retail",
    edition_id: INAUGURAL_EDITION_ID,
    sort_order: 4,
    industry_label: "General retail",
    question:
      "In NYU Stern’s January 2026 US public-company data, what was the gross margin for Retail (General)?",
    choices: [
      { id: "A", text: "33.18%" },
      { id: "B", text: "23.18%" },
      { id: "C", text: "43.18%" },
      { id: "D", text: "53.18%" },
    ],
    correct_choice_id: "A",
    explanation:
      "The sector includes 23 firms. Gross margin reflects revenue remaining after cost of goods sold.",
    metric_definition: "Aggregate sector gross margin (US public companies)",
    population_geography: "United States (23 public firms)",
    observation_year: "January 2026",
    source_title: "NYU Stern — US Public-Company Industry Margins (Jan 2026)",
    source_url: "https://pages.stern.nyu.edu/~adamodar/New_Home_Page/datafile/margin.html",
    enabled: true,
  },
  {
    id: "iq-05-construction",
    edition_id: INAUGURAL_EDITION_ID,
    sort_order: 5,
    industry_label: "Engineering / construction",
    question:
      "What was the net margin for Engineering/Construction in NYU Stern’s January 2026 US public-company data?",
    choices: [
      { id: "A", text: "2.94%" },
      { id: "B", text: "8.94%" },
      { id: "C", text: "5.94%" },
      { id: "D", text: "11.94%" },
    ],
    correct_choice_id: "C",
    explanation:
      "The sector includes 48 firms. Net margin is net income relative to revenue; monitor job profitability separately.",
    metric_definition: "Aggregate sector net margin (US public companies)",
    population_geography: "United States (48 public firms)",
    observation_year: "January 2026",
    source_title: "NYU Stern — US Public-Company Industry Margins (Jan 2026)",
    source_url: "https://pages.stern.nyu.edu/~adamodar/New_Home_Page/datafile/margin.html",
    enabled: true,
  },
  {
    id: "iq-06-healthcare",
    edition_id: INAUGURAL_EDITION_ID,
    sort_order: 6,
    industry_label: "Healthcare support services",
    question:
      "What was the net margin for Healthcare Support Services in NYU Stern’s January 2026 US public-company data?",
    choices: [
      { id: "A", text: "4.25%" },
      { id: "B", text: "1.25%" },
      { id: "C", text: "7.25%" },
      { id: "D", text: "10.25%" },
    ],
    correct_choice_id: "B",
    explanation:
      "The sector includes 104 firms. This comparison is specific to support services, not all healthcare providers.",
    metric_definition: "Aggregate sector net margin (US public companies)",
    population_geography: "United States (104 public firms)",
    observation_year: "January 2026",
    source_title: "NYU Stern — US Public-Company Industry Margins (Jan 2026)",
    source_url: "https://pages.stern.nyu.edu/~adamodar/New_Home_Page/datafile/margin.html",
    enabled: true,
  },
  {
    id: "iq-07-services",
    edition_id: INAUGURAL_EDITION_ID,
    sort_order: 7,
    industry_label: "Business & consumer services",
    question:
      "What was the gross margin for Business & Consumer Services in NYU Stern’s January 2026 US public-company data?",
    choices: [
      { id: "A", text: "13.38%" },
      { id: "B", text: "23.38%" },
      { id: "C", text: "43.38%" },
      { id: "D", text: "33.38%" },
    ],
    correct_choice_id: "D",
    explanation:
      "The sector includes 155 firms and is broader than professional services alone. Compare direct-cost classifications before drawing conclusions.",
    metric_definition: "Aggregate sector gross margin (US public companies)",
    population_geography: "United States (155 public firms)",
    observation_year: "January 2026",
    source_title: "NYU Stern — US Public-Company Industry Margins (Jan 2026)",
    source_url: "https://pages.stern.nyu.edu/~adamodar/New_Home_Page/datafile/margin.html",
    enabled: true,
  },
  {
    id: "iq-08-machinery",
    edition_id: INAUGURAL_EDITION_ID,
    sort_order: 8,
    industry_label: "Machinery",
    question:
      "What was the net margin for Machinery in NYU Stern’s January 2026 US public-company data?",
    choices: [
      { id: "A", text: "10.58%" },
      { id: "B", text: "5.58%" },
      { id: "C", text: "15.58%" },
      { id: "D", text: "20.58%" },
    ],
    correct_choice_id: "A",
    explanation:
      "The sector includes 105 firms. Net margin reflects profit relative to sales after expenses.",
    metric_definition: "Aggregate sector net margin (US public companies)",
    population_geography: "United States (105 public firms)",
    observation_year: "January 2026",
    source_title: "NYU Stern — US Public-Company Industry Margins (Jan 2026)",
    source_url: "https://pages.stern.nyu.edu/~adamodar/New_Home_Page/datafile/margin.html",
    enabled: true,
  },
];
