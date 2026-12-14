import fs from "node:fs";
import path from "node:path";
import { createServerFn } from "@tanstack/react-start";
import { getEnvVar, getSupabaseServerClient } from "./supabase.server";

export interface ClientHubFaqItem {
  id: string;
  sort_order: number;
  category: string;
  question: string;
  summary: string;
  video_url: string;
  duration_label: string;
  enabled: boolean;
  created_at?: string;
  updated_at?: string;
}

export const DEFAULT_CLIENT_HUB_FAQS: ClientHubFaqItem[] = [
  {
    id: "faq-01-first-login",
    sort_order: 1,
    category: "Getting Started",
    question: "How do I log in to the SMG Client Hub for the first time?",
    summary:
      "Click Client Hub Login at the top right of our website, enter your registered email address, and complete the two-factor verification prompt.",
    video_url: "",
    duration_label: "2 min",
    enabled: true,
  },
  {
    id: "faq-02-upload-documents",
    sort_order: 2,
    category: "Documents & Files",
    question: "How do I securely upload tax documents and financial statements?",
    summary:
      "Open the Documents tab inside your Client Hub portal, choose the appropriate tax year or folder, and drag-and-drop your PDF or spreadsheet files.",
    video_url: "",
    duration_label: "3 min",
    enabled: true,
  },
  {
    id: "faq-03-sign-returns",
    sort_order: 3,
    category: "e-Signatures",
    question: "How do I review and e-sign my tax return or engagement letter?",
    summary:
      "Navigate to Tasks or Pending Signatures in the portal to review your documents and complete your electronic signature.",
    video_url: "",
    duration_label: "2 min",
    enabled: true,
  },
  {
    id: "faq-04-reset-password",
    sort_order: 4,
    category: "Account & Security",
    question: "What should I do if I forget my password or need to update my 2FA device?",
    summary:
      "Use the Forgot Password link on the CCH Axcess Client Hub login screen, or contact our team if you need your two-factor authentication reset.",
    video_url: "",
    duration_label: "1 min",
    enabled: true,
  },
];

const DATA_DIR = path.resolve(process.cwd(), ".data");
const FAQS_FILE = path.join(DATA_DIR, "client-hub-faqs.json");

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

function readLocalFaqs(): ClientHubFaqItem[] {
  try {
    if (fs.existsSync(FAQS_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(FAQS_FILE, "utf8"));
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed as ClientHubFaqItem[];
      }
    }
  } catch {
    // ignore
  }
  return DEFAULT_CLIENT_HUB_FAQS;
}

function writeLocalFaqs(items: ClientHubFaqItem[]) {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(FAQS_FILE, JSON.stringify(items, null, 2), "utf8");
  } catch {
    // ignore
  }
}

async function seedIfEmpty(): Promise<{ tablesReady: boolean }> {
  const supabase = await getSupabaseServerClient();
  if (!supabase) return { tablesReady: false };

  try {
    const { data, error } = await supabase
      .from("client_hub_faqs")
      .select("id")
      .limit(1);

    if (error) {
      if (isMissingTableError(error)) return { tablesReady: false };
      return { tablesReady: true };
    }

    if (!data || data.length === 0) {
      await supabase.from("client_hub_faqs").upsert(DEFAULT_CLIENT_HUB_FAQS);
    }
    return { tablesReady: true };
  } catch {
    return { tablesReady: false };
  }
}

async function fetchAllFaqsInternal(): Promise<{
  faqs: ClientHubFaqItem[];
  tablesReady: boolean;
}> {
  const supabase = await getSupabaseServerClient();
  if (supabase) {
    const { tablesReady } = await seedIfEmpty();
    if (tablesReady) {
      const { data, error } = await supabase
        .from("client_hub_faqs")
        .select("*")
        .order("sort_order", { ascending: true });
      if (!error && data) {
        return { faqs: data as ClientHubFaqItem[], tablesReady: true };
      }
    }
  }
  return {
    faqs: readLocalFaqs().sort((a, b) => a.sort_order - b.sort_order),
    tablesReady: false,
  };
}

export const getPublicClientHubFaqs = createServerFn({ method: "GET" }).handler(
  async (): Promise<{ faqs: ClientHubFaqItem[] }> => {
    const { faqs } = await fetchAllFaqsInternal();
    return {
      faqs: faqs
        .filter((f) => f.enabled !== false)
        .sort((a, b) => a.sort_order - b.sort_order),
    };
  },
);

export const getAdminClientHubFaqs = createServerFn({ method: "POST" })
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
      tablesReady: boolean;
    }> => {
      if (!isAdminAuthorized(data.adminPassword)) {
        return { authorized: false, faqs: [], tablesReady: false };
      }
      const { faqs, tablesReady } = await fetchAllFaqsInternal();
      return { authorized: true, faqs, tablesReady };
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
      category: String(f.category || "Getting Started").trim(),
      question: String(f.question).trim(),
      summary: String(f.summary || "").trim(),
      video_url: String(f.video_url || "").trim(),
      duration_label: String(f.duration_label || "").trim(),
      enabled: Boolean(f.enabled),
    };

    const supabase = await getSupabaseServerClient();
    if (supabase) {
      const { tablesReady } = await seedIfEmpty();
      if (tablesReady) {
        const { error } = await supabase.from("client_hub_faqs").upsert(row);
        if (error) return { success: false, error: error.message };
        return { success: true };
      }
    }

    const local = readLocalFaqs();
    const idx = local.findIndex((item) => item.id === row.id);
    if (idx >= 0) local[idx] = row;
    else local.push(row);
    writeLocalFaqs(local);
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

    const local = readLocalFaqs().filter((item) => item.id !== data.id);
    writeLocalFaqs(local);
    return { success: true };
  });
