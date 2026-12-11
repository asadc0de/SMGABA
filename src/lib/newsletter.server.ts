import fs from "node:fs";
import path from "node:path";
import { createServerFn } from "@tanstack/react-start";
import { getEnvVar, getSupabaseServerClient } from "./supabase.server";
import {
  INAUGURAL_EDITION,
  INAUGURAL_EDITION_ID,
  INAUGURAL_QUIZ_QUESTIONS,
  type NewsletterEdition,
  type NewsletterQuizQuestion,
} from "../data/newsletterInaugural";

export interface NewsletterSurveyResponseRecord {
  id: string;
  submission_id: string;
  edition_id: string;
  poll_option_id: string;
  poll_option_label: string;
  owner_comment: string | null;
  submitted_at: string;
}

export interface NewsletterPollAggregate {
  optionId: string;
  label: string;
  count: number;
  percentage: number;
}

export interface NewsletterSurveyAnalytics {
  editionId: string;
  totalResponses: number;
  totalWithComments: number;
  latestSubmittedAt: string | null;
  aggregates: NewsletterPollAggregate[];
  comments: Array<{
    id: string;
    pollOptionId: string;
    pollOptionLabel: string;
    ownerComment: string;
    submittedAt: string;
  }>;
  csvRows: NewsletterSurveyResponseRecord[];
  expiredRawCount: number;
}

function cleanPw(str: string): string {
  let s = (str || "").replace(/[\r\n]/g, "").trim();
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    s = s.slice(1, -1);
  }
  return s.trim();
}

function isAdminAuthorized(inputPw?: string): boolean {
  const expected = getEnvVar("INTERNAL_ADMIN_PASSWORD");
  if (!expected) return true;
  return cleanPw(inputPw || "") === cleanPw(expected);
}

function sanitizeText(raw: string, maxLength = 1000): string {
  return raw
    .replace(/<[^>]*>/g, "") // strip HTML tags
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "") // strip control chars
    .trim()
    .slice(0, maxLength);
}

function isMissingTableError(err: any): boolean {
  const code = String(err?.code || "");
  const msg = String(err?.message || "").toLowerCase();
  return (
    code === "42P01" ||
    code === "PGRST205" ||
    msg.includes("does not exist") ||
    msg.includes("could not find the table")
  );
}

// Local JSON fallback store (used only if Supabase is unconfigured or tables not yet migrated)
const DATA_DIR = path.resolve(process.cwd(), ".data");
const EDITIONS_FILE = path.join(DATA_DIR, "newsletter-editions.json");
const QUIZ_FILE = path.join(DATA_DIR, "newsletter-quiz.json");
const SURVEYS_FILE = path.join(DATA_DIR, "newsletter-surveys.json");

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readLocalJson<T>(filePath: string, fallback: T): T {
  try {
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, "utf8");
      return JSON.parse(raw) as T;
    }
  } catch {
    // ignore
  }
  return fallback;
}

function writeLocalJson<T>(filePath: string, data: T): void {
  try {
    ensureDataDir();
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf8");
  } catch {
    // ignore
  }
}

// Simple in-memory sliding window rate limit (no IP/PII stored)
const recentSubmissionTimestamps: number[] = [];
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_PER_MIN = 120;

function checkRateLimit(): boolean {
  const now = Date.now();
  while (
    recentSubmissionTimestamps.length > 0 &&
    recentSubmissionTimestamps[0] !== undefined &&
    now - recentSubmissionTimestamps[0] > RATE_LIMIT_WINDOW_MS
  ) {
    recentSubmissionTimestamps.shift();
  }
  if (recentSubmissionTimestamps.length >= RATE_LIMIT_MAX_PER_MIN) {
    return false;
  }
  recentSubmissionTimestamps.push(now);
  return true;
}

async function seedInauguralIfEmpty() {
  const supabase = await getSupabaseServerClient();
  if (!supabase) return { tablesReady: false };

  try {
    const { data: existing, error } = await supabase
      .from("newsletter_editions")
      .select("id")
      .limit(1);

    if (error) {
      if (isMissingTableError(error)) {
        return { tablesReady: false };
      }
      return { tablesReady: true };
    }

    if (!existing || existing.length === 0) {
      await supabase.from("newsletter_editions").upsert({
        id: INAUGURAL_EDITION.id,
        slug: INAUGURAL_EDITION.slug,
        title: INAUGURAL_EDITION.title,
        subtitle: INAUGURAL_EDITION.subtitle,
        eyebrow: INAUGURAL_EDITION.eyebrow,
        volume: INAUGURAL_EDITION.volume,
        issue_number: INAUGURAL_EDITION.issue_number,
        issue_label: INAUGURAL_EDITION.issue_label,
        publish_date: INAUGURAL_EDITION.publish_date,
        cover_image_url: INAUGURAL_EDITION.cover_image_url,
        cover_image_alt: INAUGURAL_EDITION.cover_image_alt,
        cover_caption: INAUGURAL_EDITION.cover_caption,
        footer_tagline: INAUGURAL_EDITION.footer_tagline,
        status: INAUGURAL_EDITION.status,
        seo_title: INAUGURAL_EDITION.seo_title,
        seo_description: INAUGURAL_EDITION.seo_description,
        canonical_url: INAUGURAL_EDITION.canonical_url,
        social_image_url: INAUGURAL_EDITION.social_image_url,
        sections: INAUGURAL_EDITION.sections,
      });

      await supabase.from("newsletter_quiz_questions").upsert(
        INAUGURAL_QUIZ_QUESTIONS.map((q) => ({
          id: q.id,
          edition_id: q.edition_id,
          sort_order: q.sort_order,
          industry_label: q.industry_label,
          question: q.question,
          choices: q.choices,
          correct_choice_id: q.correct_choice_id,
          explanation: q.explanation,
          metric_definition: q.metric_definition || null,
          population_geography: q.population_geography || null,
          observation_year: q.observation_year || null,
          source_title: q.source_title,
          source_url: q.source_url,
          enabled: q.enabled,
        })),
      );
    }
    return { tablesReady: true };
  } catch {
    return { tablesReady: false };
  }
}

async function fetchAllEditionsInternal(): Promise<{
  editions: NewsletterEdition[];
  tablesReady: boolean;
}> {
  const supabase = await getSupabaseServerClient();
  if (supabase) {
    const { tablesReady } = await seedInauguralIfEmpty();
    if (tablesReady) {
      const { data, error } = await supabase
        .from("newsletter_editions")
        .select("*")
        .order("publish_date", { ascending: false });

      if (!error && data) {
        return { editions: data as NewsletterEdition[], tablesReady: true };
      }
    }
  }

  const local = readLocalJson<NewsletterEdition[]>(EDITIONS_FILE, []);
  if (local.length === 0) {
    return { editions: [INAUGURAL_EDITION], tablesReady: false };
  }
  return { editions: local, tablesReady: false };
}

async function fetchQuestionsForEditionInternal(
  editionId: string,
  includeDisabled: boolean,
): Promise<NewsletterQuizQuestion[]> {
  const supabase = await getSupabaseServerClient();
  if (supabase) {
    let query = supabase
      .from("newsletter_quiz_questions")
      .select("*")
      .eq("edition_id", editionId)
      .order("sort_order", { ascending: true });

    if (!includeDisabled) {
      query = query.eq("enabled", true);
    }

    const { data, error } = await query;
    if (!error && data && data.length > 0) {
      return data as NewsletterQuizQuestion[];
    }
    if (!error && data && data.length === 0 && editionId !== INAUGURAL_EDITION_ID) {
      return [];
    }
  }

  const local = readLocalJson<NewsletterQuizQuestion[]>(QUIZ_FILE, []);
  const source = local.length > 0 ? local : INAUGURAL_QUIZ_QUESTIONS;
  return source
    .filter((q) => q.edition_id === editionId && (includeDisabled || q.enabled))
    .sort((a, b) => a.sort_order - b.sort_order);
}

// ============================================================================
// PUBLIC SERVER FUNCTIONS
// ============================================================================

export const getPublishedNewsletterEditions = createServerFn({ method: "GET" }).handler(
  async (): Promise<{ editions: NewsletterEdition[] }> => {
    const { editions } = await fetchAllEditionsInternal();
    const published = editions
      .filter((e) => e.status === "published")
      .sort((a, b) => (b.publish_date || "").localeCompare(a.publish_date || ""));
    return { editions: published };
  },
);

export const getNewsletterEditionBySlug = createServerFn({ method: "GET" })
  .validator((data: any) => {
    const payload = data && typeof data === "object" && data.data ? data.data : data;
    return {
      slug: String(payload?.slug || "").trim(),
      preview: Boolean(payload?.preview),
      adminPassword: payload?.adminPassword ? String(payload.adminPassword) : undefined,
    };
  })
  .handler(
    async ({
      data,
    }): Promise<{
      edition: NewsletterEdition | null;
      questions: NewsletterQuizQuestion[];
      isPreview: boolean;
    }> => {
      const { editions } = await fetchAllEditionsInternal();
      const target = editions.find((e) => e.slug === data.slug || e.id === data.slug);

      if (!target) {
        return { edition: null, questions: [], isPreview: false };
      }

      const canPreview = data.preview && isAdminAuthorized(data.adminPassword);
      if (target.status !== "published" && !canPreview) {
        return { edition: null, questions: [], isPreview: false };
      }

      const questions = await fetchQuestionsForEditionInternal(target.id, false);
      return { edition: target, questions, isPreview: canPreview };
    },
  );

export const submitNewsletterSurvey = createServerFn({ method: "POST" })
  .validator((data: any) => {
    const payload = data && typeof data === "object" && data.data ? data.data : data;
    return {
      submissionId: String(payload?.submissionId || "").trim(),
      editionId: String(payload?.editionId || "").trim(),
      pollOptionId: String(payload?.pollOptionId || "").trim(),
      ownerComment: payload?.ownerComment ? String(payload.ownerComment) : "",
    };
  })
  .handler(
    async ({
      data,
    }): Promise<{ success: boolean; duplicate?: boolean; error?: string }> => {
      if (!checkRateLimit()) {
        return {
          success: false,
          error: "Too many submissions right now. Please wait a moment and try again.",
        };
      }

      if (!data.submissionId || data.submissionId.length < 8) {
        return { success: false, error: "Invalid submission token. Please refresh and try again." };
      }

      if (!data.editionId || !data.pollOptionId) {
        return {
          success: false,
          error: "Please select an option in The Business Pulse before submitting.",
        };
      }

      // Verify edition & poll option server-side
      const { editions } = await fetchAllEditionsInternal();
      const edition = editions.find((e) => e.id === data.editionId);
      if (!edition) {
        return { success: false, error: "Newsletter edition not found." };
      }

      const pulseSection = edition.sections.find((s) => s.type === "business_pulse");
      const validOption = pulseSection?.surveyConfig?.pollOptions.find(
        (o) => o.id === data.pollOptionId,
      );

      if (!validOption) {
        return { success: false, error: "Selected poll option is invalid." };
      }

      const sanitizedComment = sanitizeText(data.ownerComment || "", 1000);
      const nowUtc = new Date().toISOString();

      const supabase = await getSupabaseServerClient();
      if (supabase) {
        const { error } = await supabase.from("newsletter_survey_responses").insert({
          submission_id: data.submissionId,
          edition_id: edition.id,
          poll_option_id: validOption.id,
          poll_option_label: validOption.label,
          owner_comment: sanitizedComment || null,
          submitted_at: nowUtc,
        });

        if (!error) {
          return { success: true };
        }
        // Handle duplicate submission_id idempotently
        if (String(error.code) === "23505") {
          return { success: true, duplicate: true };
        }
        if (!isMissingTableError(error)) {
          console.error("[Newsletter Survey] Supabase insert error:", error.message);
          return {
            success: false,
            error: "Unable to save your response right now. Please try again.",
          };
        }
      }

      // Local fallback if Supabase table not yet created
      const existing = readLocalJson<NewsletterSurveyResponseRecord[]>(SURVEYS_FILE, []);
      if (existing.some((r) => r.submission_id === data.submissionId)) {
        return { success: true, duplicate: true };
      }
      existing.unshift({
        id: crypto.randomUUID(),
        submission_id: data.submissionId,
        edition_id: edition.id,
        poll_option_id: validOption.id,
        poll_option_label: validOption.label,
        owner_comment: sanitizedComment || null,
        submitted_at: nowUtc,
      });
      writeLocalJson(SURVEYS_FILE, existing);

      return { success: true };
    },
  );

// ============================================================================
// ADMIN / MARKETING SERVER FUNCTIONS (PASSWORD GATED)
// ============================================================================

export const getNewsletterAdminOverview = createServerFn({ method: "POST" })
  .validator((data: any) => {
    const payload = data && typeof data === "object" && data.data ? data.data : data;
    return { adminPassword: String(payload?.adminPassword || "") };
  })
  .handler(
    async ({
      data,
    }): Promise<{
      authorized: boolean;
      editions: NewsletterEdition[];
      questions: NewsletterQuizQuestion[];
      isConfigured: boolean;
      tablesReady: boolean;
    }> => {
      if (!isAdminAuthorized(data.adminPassword)) {
        return {
          authorized: false,
          editions: [],
          questions: [],
          isConfigured: false,
          tablesReady: false,
        };
      }

      const isConfigured = Boolean(
        getEnvVar("SUPABASE_URL") &&
          (getEnvVar("SUPABASE_SERVICE_ROLE_KEY") || getEnvVar("SUPABASE_SERVICE_KEY")),
      );

      const { editions, tablesReady } = await fetchAllEditionsInternal();

      let allQuestions: NewsletterQuizQuestion[] = [];
      const supabase = await getSupabaseServerClient();
      if (supabase && tablesReady) {
        const { data: qData } = await supabase
          .from("newsletter_quiz_questions")
          .select("*")
          .order("sort_order", { ascending: true });
        allQuestions = (qData || []) as NewsletterQuizQuestion[];
      } else {
        const localQ = readLocalJson<NewsletterQuizQuestion[]>(QUIZ_FILE, []);
        allQuestions = localQ.length > 0 ? localQ : INAUGURAL_QUIZ_QUESTIONS;
      }

      return {
        authorized: true,
        editions,
        questions: allQuestions,
        isConfigured,
        tablesReady,
      };
    },
  );

export const saveNewsletterEdition = createServerFn({ method: "POST" })
  .validator((data: any) => {
    const payload = data && typeof data === "object" && data.data ? data.data : data;
    return {
      adminPassword: String(payload?.adminPassword || ""),
      edition: payload?.edition as NewsletterEdition,
    };
  })
  .handler(async ({ data }): Promise<{ success: boolean; error?: string; edition?: NewsletterEdition }> => {
    if (!isAdminAuthorized(data.adminPassword)) {
      return { success: false, error: "Unauthorized" };
    }

    const ed = data.edition;
    if (!ed?.id || !ed?.slug || !ed?.title) {
      return { success: false, error: "Edition ID, slug, and title are required." };
    }

    const supabase = await getSupabaseServerClient();
    if (supabase) {
      const { tablesReady } = await seedInauguralIfEmpty();
      if (tablesReady) {
        const { error } = await supabase.from("newsletter_editions").upsert({
          id: ed.id,
          slug: ed.slug.trim().toLowerCase(),
          title: ed.title,
          subtitle: ed.subtitle,
          eyebrow: ed.eyebrow,
          volume: ed.volume,
          issue_number: ed.issue_number,
          issue_label: ed.issue_label,
          publish_date: ed.publish_date,
          cover_image_url: ed.cover_image_url,
          cover_image_alt: ed.cover_image_alt,
          cover_caption: ed.cover_caption,
          footer_tagline: ed.footer_tagline,
          status: ed.status,
          seo_title: ed.seo_title,
          seo_description: ed.seo_description,
          canonical_url: ed.canonical_url,
          social_image_url: ed.social_image_url,
          pdf_url: ed.pdf_url || null,
          sections: ed.sections,
        });
        if (error) {
          return { success: false, error: error.message };
        }
        return { success: true, edition: ed };
      }
    }

    const local = readLocalJson<NewsletterEdition[]>(EDITIONS_FILE, [INAUGURAL_EDITION]);
    const idx = local.findIndex((e) => e.id === ed.id);
    if (idx >= 0) local[idx] = ed;
    else local.unshift(ed);
    writeLocalJson(EDITIONS_FILE, local);
    return { success: true, edition: ed };
  });

export const duplicateNewsletterEdition = createServerFn({ method: "POST" })
  .validator((data: any) => {
    const payload = data && typeof data === "object" && data.data ? data.data : data;
    return {
      adminPassword: String(payload?.adminPassword || ""),
      sourceEditionId: String(payload?.sourceEditionId || ""),
    };
  })
  .handler(async ({ data }): Promise<{ success: boolean; error?: string; edition?: NewsletterEdition }> => {
    if (!isAdminAuthorized(data.adminPassword)) {
      return { success: false, error: "Unauthorized" };
    }

    const { editions, tablesReady } = await fetchAllEditionsInternal();
    const source = editions.find((e) => e.id === data.sourceEditionId);
    if (!source) {
      return { success: false, error: "Source edition not found." };
    }

    const nextIssueNum = String(editions.length + 1).padStart(2, "0");
    const timestampSuffix = Date.now().toString().slice(-4);
    const newId = `vol-${source.volume}-issue-${nextIssueNum}-${timestampSuffix}`;
    const newSlug = `${source.slug}-copy-${nextIssueNum}-${timestampSuffix}`;

    const cloned: NewsletterEdition = {
      ...JSON.parse(JSON.stringify(source)),
      id: newId,
      slug: newSlug,
      issue_number: nextIssueNum,
      issue_label: `Draft Issue ${nextIssueNum} | Copy of ${source.issue_label}`,
      status: "draft",
      canonical_url: `https://www.smgaba.com/resources/newsletter/${newSlug}`,
      pdf_url: "",
    };

    const sourceQuestions = await fetchQuestionsForEditionInternal(source.id, true);
    const clonedQuestions: NewsletterQuizQuestion[] = sourceQuestions.map((q, idx) => ({
      ...JSON.parse(JSON.stringify(q)),
      id: `${newId}-iq-${String(idx + 1).padStart(2, "0")}`,
      edition_id: newId,
    }));

    const supabase = await getSupabaseServerClient();
    if (supabase && tablesReady) {
      const { error } = await supabase.from("newsletter_editions").insert({
        id: cloned.id,
        slug: cloned.slug,
        title: cloned.title,
        subtitle: cloned.subtitle,
        eyebrow: cloned.eyebrow,
        volume: cloned.volume,
        issue_number: cloned.issue_number,
        issue_label: cloned.issue_label,
        publish_date: cloned.publish_date,
        cover_image_url: cloned.cover_image_url,
        cover_image_alt: cloned.cover_image_alt,
        cover_caption: cloned.cover_caption,
        footer_tagline: cloned.footer_tagline,
        status: cloned.status,
        seo_title: cloned.seo_title,
        seo_description: cloned.seo_description,
        canonical_url: cloned.canonical_url,
        social_image_url: cloned.social_image_url,
        pdf_url: null,
        sections: cloned.sections,
      });
      if (error) return { success: false, error: error.message };

      if (clonedQuestions.length > 0) {
        await supabase.from("newsletter_quiz_questions").insert(clonedQuestions);
      }
      return { success: true, edition: cloned };
    }

    const local = readLocalJson<NewsletterEdition[]>(EDITIONS_FILE, [INAUGURAL_EDITION]);
    local.unshift(cloned);
    writeLocalJson(EDITIONS_FILE, local);

    const localQ = readLocalJson<NewsletterQuizQuestion[]>(QUIZ_FILE, INAUGURAL_QUIZ_QUESTIONS);
    writeLocalJson(QUIZ_FILE, [...localQ, ...clonedQuestions]);

    return { success: true, edition: cloned };
  });

export const deleteNewsletterEdition = createServerFn({ method: "POST" })
  .validator((data: any) => {
    const payload = data && typeof data === "object" && data.data ? data.data : data;
    return {
      adminPassword: String(payload?.adminPassword || ""),
      editionId: String(payload?.editionId || ""),
    };
  })
  .handler(async ({ data }): Promise<{ success: boolean; error?: string }> => {
    if (!isAdminAuthorized(data.adminPassword)) {
      return { success: false, error: "Unauthorized" };
    }
    const supabase = await getSupabaseServerClient();
    if (supabase) {
      const { error } = await supabase
        .from("newsletter_editions")
        .delete()
        .eq("id", data.editionId);
      if (!error) return { success: true };
      if (!isMissingTableError(error)) return { success: false, error: error.message };
    }

    const local = readLocalJson<NewsletterEdition[]>(EDITIONS_FILE, [INAUGURAL_EDITION]);
    writeLocalJson(
      EDITIONS_FILE,
      local.filter((e) => e.id !== data.editionId),
    );
    return { success: true };
  });

export const saveNewsletterQuizQuestion = createServerFn({ method: "POST" })
  .validator((data: any) => {
    const payload = data && typeof data === "object" && data.data ? data.data : data;
    return {
      adminPassword: String(payload?.adminPassword || ""),
      question: payload?.question as NewsletterQuizQuestion,
    };
  })
  .handler(async ({ data }): Promise<{ success: boolean; error?: string }> => {
    if (!isAdminAuthorized(data.adminPassword)) {
      return { success: false, error: "Unauthorized" };
    }
    const q = data.question;
    if (!q?.id || !q?.edition_id || !q?.industry_label || !q?.question) {
      return { success: false, error: "Missing required quiz question fields." };
    }

    const supabase = await getSupabaseServerClient();
    if (supabase) {
      const { tablesReady } = await seedInauguralIfEmpty();
      if (tablesReady) {
        const { error } = await supabase.from("newsletter_quiz_questions").upsert({
          id: q.id,
          edition_id: q.edition_id,
          sort_order: q.sort_order,
          industry_label: q.industry_label,
          question: q.question,
          choices: q.choices,
          correct_choice_id: q.correct_choice_id,
          explanation: q.explanation,
          metric_definition: q.metric_definition || null,
          population_geography: q.population_geography || null,
          observation_year: q.observation_year || null,
          source_title: q.source_title,
          source_url: q.source_url,
          enabled: q.enabled,
        });
        if (error) return { success: false, error: error.message };
        return { success: true };
      }
    }

    const localQ = readLocalJson<NewsletterQuizQuestion[]>(QUIZ_FILE, INAUGURAL_QUIZ_QUESTIONS);
    const idx = localQ.findIndex((item) => item.id === q.id);
    if (idx >= 0) localQ[idx] = q;
    else localQ.push(q);
    writeLocalJson(QUIZ_FILE, localQ);
    return { success: true };
  });

export const deleteNewsletterQuizQuestion = createServerFn({ method: "POST" })
  .validator((data: any) => {
    const payload = data && typeof data === "object" && data.data ? data.data : data;
    return {
      adminPassword: String(payload?.adminPassword || ""),
      questionId: String(payload?.questionId || ""),
    };
  })
  .handler(async ({ data }): Promise<{ success: boolean; error?: string }> => {
    if (!isAdminAuthorized(data.adminPassword)) {
      return { success: false, error: "Unauthorized" };
    }
    const supabase = await getSupabaseServerClient();
    if (supabase) {
      const { error } = await supabase
        .from("newsletter_quiz_questions")
        .delete()
        .eq("id", data.questionId);
      if (!error) return { success: true };
      if (!isMissingTableError(error)) return { success: false, error: error.message };
    }

    const localQ = readLocalJson<NewsletterQuizQuestion[]>(QUIZ_FILE, INAUGURAL_QUIZ_QUESTIONS);
    writeLocalJson(
      QUIZ_FILE,
      localQ.filter((item) => item.id !== data.questionId),
    );
    return { success: true };
  });

export const getNewsletterSurveyAnalytics = createServerFn({ method: "POST" })
  .validator((data: any) => {
    const payload = data && typeof data === "object" && data.data ? data.data : data;
    return {
      adminPassword: String(payload?.adminPassword || ""),
      editionId: String(payload?.editionId || INAUGURAL_EDITION_ID),
    };
  })
  .handler(
    async ({
      data,
    }): Promise<{
      authorized: boolean;
      analytics?: NewsletterSurveyAnalytics;
      error?: string;
    }> => {
      if (!isAdminAuthorized(data.adminPassword)) {
        return { authorized: false, error: "Unauthorized" };
      }

      const { editions } = await fetchAllEditionsInternal();
      const edition = editions.find((e) => e.id === data.editionId) || INAUGURAL_EDITION;
      const pulseSection = edition.sections.find((s) => s.type === "business_pulse");
      const pollOptions = pulseSection?.surveyConfig?.pollOptions || [];

      let responses: NewsletterSurveyResponseRecord[] = [];
      const supabase = await getSupabaseServerClient();
      if (supabase) {
        const { data: rows, error } = await supabase
          .from("newsletter_survey_responses")
          .select("*")
          .eq("edition_id", edition.id)
          .order("submitted_at", { ascending: false });

        if (!error && rows) {
          responses = rows as NewsletterSurveyResponseRecord[];
        } else if (error && isMissingTableError(error)) {
          responses = readLocalJson<NewsletterSurveyResponseRecord[]>(SURVEYS_FILE, []).filter(
            (r) => r.edition_id === edition.id,
          );
        }
      } else {
        responses = readLocalJson<NewsletterSurveyResponseRecord[]>(SURVEYS_FILE, []).filter(
          (r) => r.edition_id === edition.id,
        );
      }

      const totalResponses = responses.length;
      const counts = new Map<string, number>();
      for (const opt of pollOptions) {
        counts.set(opt.id, 0);
      }
      for (const r of responses) {
        counts.set(r.poll_option_id, (counts.get(r.poll_option_id) || 0) + 1);
      }

      const aggregates: NewsletterPollAggregate[] = pollOptions.map((opt) => {
        const count = counts.get(opt.id) || 0;
        const percentage = totalResponses > 0 ? Math.round((count / totalResponses) * 1000) / 10 : 0;
        return {
          optionId: opt.id,
          label: opt.label,
          count,
          percentage,
        };
      });

      const comments = responses
        .filter((r) => Boolean(r.owner_comment && r.owner_comment.trim().length > 0))
        .map((r) => ({
          id: r.id,
          pollOptionId: r.poll_option_id,
          pollOptionLabel: r.poll_option_label,
          ownerComment: r.owner_comment as string,
          submittedAt: r.submitted_at,
        }));

      const twelveMonthsAgo = Date.now() - 365 * 24 * 60 * 60 * 1000;
      const expiredRawCount = responses.filter(
        (r) =>
          Boolean(r.owner_comment) && new Date(r.submitted_at).getTime() < twelveMonthsAgo,
      ).length;

      return {
        authorized: true,
        analytics: {
          editionId: edition.id,
          totalResponses,
          totalWithComments: comments.length,
          latestSubmittedAt: responses[0]?.submitted_at || null,
          aggregates,
          comments,
          csvRows: responses,
          expiredRawCount,
        },
      };
    },
  );

export const purgeExpiredSurveyComments = createServerFn({ method: "POST" })
  .validator((data: any) => {
    const payload = data && typeof data === "object" && data.data ? data.data : data;
    return { adminPassword: String(payload?.adminPassword || "") };
  })
  .handler(async ({ data }): Promise<{ success: boolean; purgedCount?: number; error?: string }> => {
    if (!isAdminAuthorized(data.adminPassword)) {
      return { success: false, error: "Unauthorized" };
    }

    const cutoffIso = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString();
    const supabase = await getSupabaseServerClient();
    if (supabase) {
      const { data: updated, error } = await supabase
        .from("newsletter_survey_responses")
        .update({ owner_comment: null })
        .lt("submitted_at", cutoffIso)
        .not("owner_comment", "is", null)
        .select("id");

      if (!error) {
        return { success: true, purgedCount: updated?.length || 0 };
      }
      if (!isMissingTableError(error)) {
        return { success: false, error: error.message };
      }
    }

    const local = readLocalJson<NewsletterSurveyResponseRecord[]>(SURVEYS_FILE, []);
    let purgedCount = 0;
    const cutoffMs = new Date(cutoffIso).getTime();
    const next = local.map((r) => {
      if (r.owner_comment && new Date(r.submitted_at).getTime() < cutoffMs) {
        purgedCount++;
        return { ...r, owner_comment: null };
      }
      return r;
    });
    writeLocalJson(SURVEYS_FILE, next);
    return { success: true, purgedCount };
  });

export const uploadNewsletterPdf = createServerFn({ method: "POST" })
  .validator((data: any) => {
    const payload = data && typeof data === "object" && data.data ? data.data : data;
    return {
      adminPassword: String(payload?.adminPassword || ""),
      fileName: String(payload?.fileName || "newsletter.pdf"),
      base64Data: String(payload?.base64Data || ""),
    };
  })
  .handler(async ({ data }): Promise<{ success: boolean; url?: string; error?: string }> => {
    if (!isAdminAuthorized(data.adminPassword)) {
      return { success: false, error: "Unauthorized" };
    }
    if (!data.base64Data) {
      return { success: false, error: "No PDF file data provided." };
    }

    const cleanName = data.fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
    const uniqueFile = `${Date.now()}-${cleanName.endsWith(".pdf") ? cleanName : `${cleanName}.pdf`}`;
    const buffer = Buffer.from(data.base64Data, "base64");

    const supabase = await getSupabaseServerClient();
    if (supabase) {
      const bucketName = "newsletter-pdfs";
      // Ensure bucket exists (ignore error if already exists)
      await supabase.storage
        .createBucket(bucketName, { public: true })
        .catch(() => null);

      const storagePath = `editions/${uniqueFile}`;
      const { error: uploadError } = await supabase.storage
        .from(bucketName)
        .upload(storagePath, buffer, {
          contentType: "application/pdf",
          upsert: true,
        });

      if (uploadError) {
        return { success: false, error: uploadError.message };
      }

      const { data: urlData } = supabase.storage
        .from(bucketName)
        .getPublicUrl(storagePath);

      return { success: true, url: urlData.publicUrl };
    }

    // Local fallback if Supabase isn't configured
    const pdfDir = path.resolve(process.cwd(), "public", "pdfs", "newsletter");
    if (!fs.existsSync(pdfDir)) {
      fs.mkdirSync(pdfDir, { recursive: true });
    }
    fs.writeFileSync(path.join(pdfDir, uniqueFile), buffer);
    return { success: true, url: `/pdfs/newsletter/${uniqueFile}` };
  });
