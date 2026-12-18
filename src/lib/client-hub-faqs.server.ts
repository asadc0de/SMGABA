import fs from "node:fs";
import path from "node:path";
import { createServerFn } from "@tanstack/react-start";
import { getEnvVar, getSupabaseServerClient } from "./supabase.server";
import {
  DEFAULT_CLIENT_HUB_FAQS,
  DEFAULT_CLIENT_HUB_VIDEOS,
  DEFAULT_RESOURCE_SETTINGS,
  type ClientHubFaqItem,
  type ClientHubVideoItem,
  type ClientHubResourceSettings,
} from "@/data/clientHubResourcesData";

export type {
  ClientHubFaqItem,
  ClientHubVideoItem,
  ClientHubResourceSettings,
};

const DATA_DIR = path.resolve(process.cwd(), ".data");
const FAQS_FILE = path.join(DATA_DIR, "client-hub-faqs.json");
const VIDEOS_FILE = path.join(DATA_DIR, "client-hub-videos.json");
const SETTINGS_FILE = path.join(DATA_DIR, "client-hub-settings.json");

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

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readLocalJson<T>(filePath: string, fallback: T): T {
  try {
    if (fs.existsSync(filePath)) {
      const parsed = JSON.parse(fs.readFileSync(filePath, "utf8"));
      if (parsed !== null && parsed !== undefined) {
        return parsed as T;
      }
    }
  } catch {
    // ignore
  }
  return fallback;
}

function writeLocalJson<T>(filePath: string, value: T) {
  try {
    ensureDataDir();
    fs.writeFileSync(filePath, JSON.stringify(value, null, 2), "utf8");
  } catch {
    // ignore
  }
}

const OLD_STARTER_IDS = new Set([
  "faq-01-first-login",
  "faq-02-upload-documents",
  "faq-03-sign-returns",
  "faq-04-reset-password",
]);

function isOnlyOldStarterFaqs(list: ClientHubFaqItem[]): boolean {
  return list.length > 0 && list.length <= 4 && list.every((f) => OLD_STARTER_IDS.has(f.id));
}

async function seedFaqsIfNeeded(): Promise<{ tablesReady: boolean }> {
  const supabase = await getSupabaseServerClient();
  if (!supabase) return { tablesReady: false };

  try {
    const { data, error } = await supabase
      .from("client_hub_faqs")
      .select("id")
      .limit(10);

    if (error) {
      if (isMissingTableError(error)) return { tablesReady: false };
      return { tablesReady: true };
    }

    const existing = (data || []) as Array<{ id: string }>;
    const upsertDefaults = async () => {
      const { error: upErr } = await supabase
        .from("client_hub_faqs")
        .upsert(DEFAULT_CLIENT_HUB_FAQS);
      if (upErr && String(upErr.message || "").includes("is_quick_answer")) {
        // Retry without is_quick_answer if migration column hasn't been applied yet
        const stripped = DEFAULT_CLIENT_HUB_FAQS.map(({ is_quick_answer: _ignored, ...rest }) => rest);
        await supabase.from("client_hub_faqs").upsert(stripped);
      }
    };

    if (existing.length === 0) {
      await upsertDefaults();
    } else if (
      existing.length <= 4 &&
      existing.every((r) => OLD_STARTER_IDS.has(r.id))
    ) {
      // Upgrade old 4 starter FAQs (including removing old password/2FA FAQ) to the 63 approved FAQs
      await supabase
        .from("client_hub_faqs")
        .delete()
        .in("id", Array.from(OLD_STARTER_IDS));
      await upsertDefaults();
    }

    return { tablesReady: true };
  } catch {
    return { tablesReady: false };
  }
}

async function seedVideosIfNeeded(): Promise<boolean> {
  const supabase = await getSupabaseServerClient();
  if (!supabase) return false;

  try {
    const { data, error } = await supabase
      .from("client_hub_videos")
      .select("id")
      .limit(1);

    if (error) return false;
    if (!data || data.length === 0) {
      await supabase.from("client_hub_videos").upsert(DEFAULT_CLIENT_HUB_VIDEOS);
    }
    return true;
  } catch {
    return false;
  }
}

async function fetchAllResourcesInternal(): Promise<{
  faqs: ClientHubFaqItem[];
  videos: ClientHubVideoItem[];
  settings: ClientHubResourceSettings;
  tablesReady: boolean;
}> {
  const supabase = await getSupabaseServerClient();
  let tablesReady = false;

  let faqs: ClientHubFaqItem[] | null = null;
  let videos: ClientHubVideoItem[] | null = null;
  let settings: ClientHubResourceSettings | null = null;

  if (supabase) {
    const seedRes = await seedFaqsIfNeeded();
    tablesReady = seedRes.tablesReady;
    if (tablesReady) {
      await seedVideosIfNeeded();

      const [faqRes, vidRes, setRes] = await Promise.all([
        supabase
          .from("client_hub_faqs")
          .select("*")
          .order("sort_order", { ascending: true }),
        supabase
          .from("client_hub_videos")
          .select("*")
          .order("sort_order", { ascending: true }),
        supabase
          .from("client_hub_resource_settings")
          .select("data")
          .eq("id", "default")
          .maybeSingle(),
      ]);

      if (!faqRes.error && Array.isArray(faqRes.data)) {
        const dbFaqs = faqRes.data as ClientHubFaqItem[];
        if (dbFaqs.length > 0 && !isOnlyOldStarterFaqs(dbFaqs)) {
          // Ensure is_quick_answer defaults if column wasn't migrated yet
          const quickIds = new Set(
            DEFAULT_CLIENT_HUB_FAQS.filter((d) => d.is_quick_answer).map((d) => d.id),
          );
          faqs = dbFaqs.map((item) => ({
            ...item,
            is_quick_answer:
              item.is_quick_answer !== undefined
                ? item.is_quick_answer
                : quickIds.has(item.id),
          }));
        }
      }
      if (!vidRes.error && Array.isArray(vidRes.data)) {
        videos = vidRes.data as ClientHubVideoItem[];
      }
      if (!setRes.error && setRes.data?.data) {
        settings = {
          ...DEFAULT_RESOURCE_SETTINGS,
          ...(setRes.data.data as Partial<ClientHubResourceSettings>),
        };
      }
    }
  }

  if (!faqs) {
    const local = readLocalJson<ClientHubFaqItem[]>(FAQS_FILE, []);
    faqs =
      local.length === 0 || isOnlyOldStarterFaqs(local)
        ? DEFAULT_CLIENT_HUB_FAQS
        : local;
  }
  if (!videos) {
    const localV = readLocalJson<ClientHubVideoItem[]>(VIDEOS_FILE, []);
    videos = localV.length === 0 ? DEFAULT_CLIENT_HUB_VIDEOS : localV;
  }
  if (!settings) {
    const localS = readLocalJson<Partial<ClientHubResourceSettings>>(
      SETTINGS_FILE,
      {},
    );
    settings = { ...DEFAULT_RESOURCE_SETTINGS, ...localS };
  }

  return {
    faqs: [...faqs].sort((a, b) => a.sort_order - b.sort_order),
    videos: [...videos].sort((a, b) => a.sort_order - b.sort_order),
    settings,
    tablesReady,
  };
}

// ============================================================================
// PUBLIC SERVER FUNCTION
// ============================================================================

export const getPublicClientHubResources = createServerFn({ method: "GET" }).handler(
  async (): Promise<{
    faqs: ClientHubFaqItem[];
    videos: ClientHubVideoItem[];
    settings: ClientHubResourceSettings;
  }> => {
    const { faqs, videos, settings } = await fetchAllResourcesInternal();
    return {
      faqs: faqs.filter((f) => f.enabled !== false),
      videos: videos.filter((v) => v.enabled !== false),
      settings,
    };
  },
);

// ============================================================================
// ADMIN SERVER FUNCTIONS
// ============================================================================

export const getAdminClientHubResources = createServerFn({ method: "POST" })
  .validator((data: any) => {
    const payload = data && typeof data === "object" && data.data ? data.data : data;
    return { adminPassword: String(payload?.adminPassword || "") };
  })
  .handler(
    async ({
      data,
    }): Promise<{
      authorized: boolean;
      faqs: ClientHubFaqItem[];
      videos: ClientHubVideoItem[];
      settings: ClientHubResourceSettings;
      tablesReady: boolean;
    }> => {
      if (!isAdminAuthorized(data.adminPassword)) {
        return {
          authorized: false,
          faqs: [],
          videos: [],
          settings: DEFAULT_RESOURCE_SETTINGS,
          tablesReady: false,
        };
      }
      const res = await fetchAllResourcesInternal();
      return { authorized: true, ...res };
    },
  );

export const saveClientHubFaq = createServerFn({ method: "POST" })
  .validator((data: any) => {
    const payload = data && typeof data === "object" && data.data ? data.data : data;
    return {
      adminPassword: String(payload?.adminPassword || ""),
      faq: payload?.faq as ClientHubFaqItem,
    };
  })
  .handler(async ({ data }): Promise<{ success: boolean; error?: string }> => {
    if (!isAdminAuthorized(data.adminPassword)) {
      return { success: false, error: "Unauthorized" };
    }
    const f = data.faq;
    if (!f?.id || !f?.question?.trim()) {
      return { success: false, error: "Question is required." };
    }

    const row: ClientHubFaqItem = {
      id: f.id,
      sort_order: Number(f.sort_order) || 1,
      category: String(f.category || "01 / Getting started & access").trim(),
      question: String(f.question).trim(),
      summary: String(f.summary || "").trim(),
      video_url: String(f.video_url || "").trim(),
      duration_label: String(f.duration_label || "").trim(),
      is_quick_answer: Boolean(f.is_quick_answer),
      enabled: Boolean(f.enabled),
    };

    const supabase = await getSupabaseServerClient();
    if (supabase) {
      const { tablesReady } = await seedFaqsIfNeeded();
      if (tablesReady) {
        const { error } = await supabase.from("client_hub_faqs").upsert(row);
        if (error) return { success: false, error: error.message };
        return { success: true };
      }
    }

    const local = readLocalJson<ClientHubFaqItem[]>(
      FAQS_FILE,
      DEFAULT_CLIENT_HUB_FAQS,
    );
    const idx = local.findIndex((item) => item.id === row.id);
    if (idx >= 0) local[idx] = row;
    else local.push(row);
    writeLocalJson(FAQS_FILE, local);
    return { success: true };
  });

export const deleteClientHubFaq = createServerFn({ method: "POST" })
  .validator((data: any) => {
    const payload = data && typeof data === "object" && data.data ? data.data : data;
    return {
      adminPassword: String(payload?.adminPassword || ""),
      id: String(payload?.id || ""),
    };
  })
  .handler(async ({ data }): Promise<{ success: boolean; error?: string }> => {
    if (!isAdminAuthorized(data.adminPassword)) {
      return { success: false, error: "Unauthorized" };
    }

    const supabase = await getSupabaseServerClient();
    if (supabase) {
      const { error } = await supabase
        .from("client_hub_faqs")
        .delete()
        .eq("id", data.id);
      if (!error) return { success: true };
      if (!isMissingTableError(error)) return { success: false, error: error.message };
    }

    const local = readLocalJson<ClientHubFaqItem[]>(
      FAQS_FILE,
      DEFAULT_CLIENT_HUB_FAQS,
    ).filter((item) => item.id !== data.id);
    writeLocalJson(FAQS_FILE, local);
    return { success: true };
  });

export const renameClientHubCategory = createServerFn({ method: "POST" })
  .validator((data: any) => {
    const payload = data && typeof data === "object" && data.data ? data.data : data;
    return {
      adminPassword: String(payload?.adminPassword || ""),
      oldName: String(payload?.oldName || "").trim(),
      newName: String(payload?.newName || "").trim(),
    };
  })
  .handler(async ({ data }): Promise<{ success: boolean; error?: string }> => {
    if (!isAdminAuthorized(data.adminPassword)) {
      return { success: false, error: "Unauthorized" };
    }
    if (!data.oldName || !data.newName) {
      return { success: false, error: "Both old and new category names are required." };
    }

    const supabase = await getSupabaseServerClient();
    if (supabase) {
      const { error } = await supabase
        .from("client_hub_faqs")
        .update({ category: data.newName })
        .eq("category", data.oldName);
      if (!error) return { success: true };
      if (!isMissingTableError(error)) return { success: false, error: error.message };
    }

    const local = readLocalJson<ClientHubFaqItem[]>(
      FAQS_FILE,
      DEFAULT_CLIENT_HUB_FAQS,
    ).map((item) =>
      item.category === data.oldName ? { ...item, category: data.newName } : item,
    );
    writeLocalJson(FAQS_FILE, local);
    return { success: true };
  });

export const saveClientHubVideo = createServerFn({ method: "POST" })
  .validator((data: any) => {
    const payload = data && typeof data === "object" && data.data ? data.data : data;
    return {
      adminPassword: String(payload?.adminPassword || ""),
      video: payload?.video as ClientHubVideoItem,
    };
  })
  .handler(async ({ data }): Promise<{ success: boolean; error?: string }> => {
    if (!isAdminAuthorized(data.adminPassword)) {
      return { success: false, error: "Unauthorized" };
    }
    const v = data.video;
    if (!v?.id || !v?.title?.trim()) {
      return { success: false, error: "Video title is required." };
    }

    const row: ClientHubVideoItem = {
      id: v.id,
      sort_order: Number(v.sort_order) || 1,
      title: String(v.title).trim(),
      status: String(v.status || "Planned").trim(),
      coverage: String(v.coverage || "").trim(),
      video_url: String(v.video_url || "").trim(),
      duration_label: String(v.duration_label || "1–3 min").trim(),
      enabled: Boolean(v.enabled),
    };

    const supabase = await getSupabaseServerClient();
    if (supabase) {
      const ok = await seedVideosIfNeeded();
      if (ok) {
        const { error } = await supabase.from("client_hub_videos").upsert(row);
        if (error) return { success: false, error: error.message };
        return { success: true };
      }
    }

    const local = readLocalJson<ClientHubVideoItem[]>(
      VIDEOS_FILE,
      DEFAULT_CLIENT_HUB_VIDEOS,
    );
    const idx = local.findIndex((item) => item.id === row.id);
    if (idx >= 0) local[idx] = row;
    else local.push(row);
    writeLocalJson(VIDEOS_FILE, local);
    return { success: true };
  });

export const deleteClientHubVideo = createServerFn({ method: "POST" })
  .validator((data: any) => {
    const payload = data && typeof data === "object" && data.data ? data.data : data;
    return {
      adminPassword: String(payload?.adminPassword || ""),
      id: String(payload?.id || ""),
    };
  })
  .handler(async ({ data }): Promise<{ success: boolean; error?: string }> => {
    if (!isAdminAuthorized(data.adminPassword)) {
      return { success: false, error: "Unauthorized" };
    }

    const supabase = await getSupabaseServerClient();
    if (supabase) {
      const { error } = await supabase
        .from("client_hub_videos")
        .delete()
        .eq("id", data.id);
      if (!error) return { success: true };
      if (!isMissingTableError(error)) return { success: false, error: error.message };
    }

    const local = readLocalJson<ClientHubVideoItem[]>(
      VIDEOS_FILE,
      DEFAULT_CLIENT_HUB_VIDEOS,
    ).filter((item) => item.id !== data.id);
    writeLocalJson(VIDEOS_FILE, local);
    return { success: true };
  });

export const saveClientHubResourceSettings = createServerFn({ method: "POST" })
  .validator((data: any) => {
    const payload = data && typeof data === "object" && data.data ? data.data : data;
    return {
      adminPassword: String(payload?.adminPassword || ""),
      settings: payload?.settings as ClientHubResourceSettings,
    };
  })
  .handler(async ({ data }): Promise<{ success: boolean; error?: string }> => {
    if (!isAdminAuthorized(data.adminPassword)) {
      return { success: false, error: "Unauthorized" };
    }

    const supabase = await getSupabaseServerClient();
    if (supabase) {
      const { error } = await supabase
        .from("client_hub_resource_settings")
        .upsert({ id: "default", data: data.settings });
      if (!error) return { success: true };
      if (!isMissingTableError(error)) return { success: false, error: error.message };
    }

    writeLocalJson(SETTINGS_FILE, data.settings);
    return { success: true };
  });
