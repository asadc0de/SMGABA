import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { createServerFn } from "@tanstack/react-start";
import { getEnvVar, getSupabaseServerClient } from "./supabase.server";
import { processContactSubmission } from "./contact.server";

export interface MailchimpSettingsRow {
  id: string;
  audience_id: string;
  server_prefix: string;
  encrypted_api_key: string | null;
  api_key_last4: string | null;
  require_first_name: boolean;
  require_last_name: boolean;
  double_opt_in: boolean;
  enabled: boolean;
  updated_at?: string;
}

export interface MailchimpAdminSettingsView {
  audienceId: string;
  serverPrefix: string;
  hasApiKey: boolean;
  apiKeyLast4: string;
  requireFirstName: boolean;
  requireLastName: boolean;
  doubleOptIn: boolean;
  enabled: boolean;
}

export interface PublicMailchimpFormConfig {
  enabled: boolean;
  requireFirstName: boolean;
  requireLastName: boolean;
}

const DATA_DIR = path.resolve(process.cwd(), ".data");
const MAILCHIMP_FILE = path.join(DATA_DIR, "mailchimp-settings.json");

const DEFAULT_ROW: MailchimpSettingsRow = {
  id: "default",
  audience_id: "",
  server_prefix: "",
  encrypted_api_key: null,
  api_key_last4: null,
  require_first_name: false,
  require_last_name: false,
  double_opt_in: false,
  enabled: false,
};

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

function getEncryptionKey(): Buffer {
  const secret =
    getEnvVar("MAILCHIMP_ENCRYPTION_KEY") ||
    getEnvVar("INTERNAL_ADMIN_PASSWORD") ||
    getEnvVar("SUPABASE_SERVICE_ROLE_KEY") ||
    "smg-default-dev-key";
  return crypto.scryptSync(secret, "smg-mailchimp-aes256-salt", 32);
}

function encryptApiKey(plainKey: string): string {
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(plainKey, "utf8"), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return `${iv.toString("hex")}:${authTag.toString("hex")}:${encrypted.toString("hex")}`;
}

function decryptApiKey(payload: string): string | null {
  try {
    const parts = payload.split(":");
    if (parts.length !== 3) return null;
    const [ivHex, tagHex, dataHex] = parts;
    if (!ivHex || !tagHex || !dataHex) return null;
    const key = getEncryptionKey();
    const decipher = crypto.createDecipheriv(
      "aes-256-gcm",
      key,
      Buffer.from(ivHex, "hex"),
    );
    decipher.setAuthTag(Buffer.from(tagHex, "hex"));
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(dataHex, "hex")),
      decipher.final(),
    ]);
    return decrypted.toString("utf8");
  } catch {
    return null;
  }
}

function extractServerPrefix(apiKey: string): string {
  const parts = apiKey.trim().split("-");
  const suffix = parts[parts.length - 1] || "";
  return /^us\d+$/i.test(suffix) ? suffix.toLowerCase() : "";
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

async function readMailchimpRow(): Promise<MailchimpSettingsRow> {
  const supabase = await getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("newsletter_mailchimp_settings")
      .select("*")
      .eq("id", "default")
      .maybeSingle();

    if (!error && data) {
      return data as MailchimpSettingsRow;
    }
    if (!error && !data) {
      return DEFAULT_ROW;
    }
    if (error && !isMissingTableError(error)) {
      console.error("[Mailchimp] Supabase read error:", error.message);
    }
  }

  try {
    if (fs.existsSync(MAILCHIMP_FILE)) {
      return JSON.parse(fs.readFileSync(MAILCHIMP_FILE, "utf8")) as MailchimpSettingsRow;
    }
  } catch {
    // ignore
  }
  return DEFAULT_ROW;
}

async function writeMailchimpRow(row: MailchimpSettingsRow): Promise<{ success: boolean; error?: string }> {
  const supabase = await getSupabaseServerClient();
  if (supabase) {
    const { error } = await supabase
      .from("newsletter_mailchimp_settings")
      .upsert(row);

    if (!error) {
      return { success: true };
    }
    if (!isMissingTableError(error)) {
      return { success: false, error: error.message };
    }
  }

  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(MAILCHIMP_FILE, JSON.stringify(row, null, 2), "utf8");
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || "Failed to save locally." };
  }
}

// ============================================================================
// ADMIN SERVER FUNCTIONS
// ============================================================================

export const getMailchimpAdminSettings = createServerFn({ method: "POST" })
  .validator((data: any) => {
    const payload = data && typeof data === "object" && data.data ? data.data : data;
    return { adminPassword: String(payload?.adminPassword || "") };
  })
  .handler(
    async ({
      data,
    }): Promise<{
      authorized: boolean;
      settings?: MailchimpAdminSettingsView;
    }> => {
      if (!isAdminAuthorized(data.adminPassword)) {
        return { authorized: false };
      }

      const row = await readMailchimpRow();
      return {
        authorized: true,
        settings: {
          audienceId: row.audience_id || "",
          serverPrefix: row.server_prefix || "",
          hasApiKey: Boolean(row.encrypted_api_key),
          apiKeyLast4: row.api_key_last4 || "",
          requireFirstName: Boolean(row.require_first_name),
          requireLastName: Boolean(row.require_last_name),
          doubleOptIn: Boolean(row.double_opt_in),
          enabled: Boolean(row.enabled),
        },
      };
    },
  );

export const saveMailchimpAdminSettings = createServerFn({ method: "POST" })
  .validator((data: any) => {
    const payload = data && typeof data === "object" && data.data ? data.data : data;
    return {
      adminPassword: String(payload?.adminPassword || ""),
      audienceId: String(payload?.audienceId || "").trim(),
      serverPrefix: String(payload?.serverPrefix || "").trim().toLowerCase(),
      apiKey: payload?.apiKey ? String(payload.apiKey).trim() : "",
      clearApiKey: Boolean(payload?.clearApiKey),
      requireFirstName: Boolean(payload?.requireFirstName),
      requireLastName: Boolean(payload?.requireLastName),
      doubleOptIn: Boolean(payload?.doubleOptIn),
      enabled: Boolean(payload?.enabled),
    };
  })
  .handler(
    async ({
      data,
    }): Promise<{
      success: boolean;
      error?: string;
      settings?: MailchimpAdminSettingsView;
    }> => {
      if (!isAdminAuthorized(data.adminPassword)) {
        return { success: false, error: "Unauthorized" };
      }

      const existing = await readMailchimpRow();
      let encryptedApiKey = existing.encrypted_api_key;
      let apiKeyLast4 = existing.api_key_last4;
      let serverPrefix = data.serverPrefix || existing.server_prefix;

      if (data.clearApiKey) {
        encryptedApiKey = null;
        apiKeyLast4 = null;
      } else if (data.apiKey) {
        encryptedApiKey = encryptApiKey(data.apiKey);
        apiKeyLast4 = data.apiKey.slice(-4);
        const extracted = extractServerPrefix(data.apiKey);
        if (extracted) {
          serverPrefix = extracted;
        }
      }

      const nextRow: MailchimpSettingsRow = {
        id: "default",
        audience_id: data.audienceId,
        server_prefix: serverPrefix,
        encrypted_api_key: encryptedApiKey,
        api_key_last4: apiKeyLast4,
        require_first_name: data.requireFirstName,
        require_last_name: data.requireLastName,
        double_opt_in: data.doubleOptIn,
        enabled: data.enabled,
      };

      const saved = await writeMailchimpRow(nextRow);
      if (!saved.success) {
        return { success: false, error: saved.error || "Failed to save Mailchimp settings." };
      }

      return {
        success: true,
        settings: {
          audienceId: nextRow.audience_id,
          serverPrefix: nextRow.server_prefix,
          hasApiKey: Boolean(nextRow.encrypted_api_key),
          apiKeyLast4: nextRow.api_key_last4 || "",
          requireFirstName: nextRow.require_first_name,
          requireLastName: nextRow.require_last_name,
          doubleOptIn: nextRow.double_opt_in,
          enabled: nextRow.enabled,
        },
      };
    },
  );

// ============================================================================
// PUBLIC CONFIG & SUBSCRIPTION HANDLER
// ============================================================================

export const getPublicMailchimpFormConfig = createServerFn({ method: "GET" }).handler(
  async (): Promise<PublicMailchimpFormConfig> => {
    const row = await readMailchimpRow();
    return {
      enabled: Boolean(row.enabled && row.audience_id && row.encrypted_api_key),
      requireFirstName: Boolean(row.require_first_name),
      requireLastName: Boolean(row.require_last_name),
    };
  },
);

export const subscribeToNewsletter = createServerFn({ method: "POST" })
  .validator((data: any) => {
    const payload = data && typeof data === "object" && data.data ? data.data : data;
    return {
      email: String(payload?.email || "").trim().toLowerCase(),
      firstName: String(payload?.firstName || "").trim(),
      lastName: String(payload?.lastName || "").trim(),
      source: String(payload?.source || "resources-newsletter").trim(),
      website: payload?.website ? String(payload.website) : undefined,
    };
  })
  .handler(async ({ data }): Promise<{ success: boolean; error?: string; via?: "mailchimp" | "contact" }> => {
    // Honeypot check
    if (data.website) {
      return { success: true };
    }

    if (!data.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      return { success: false, error: "Please enter a valid email address." };
    }

    const row = await readMailchimpRow();
    if (row.require_first_name && !data.firstName) {
      return { success: false, error: "First name is required." };
    }
    if (row.require_last_name && !data.lastName) {
      return { success: false, error: "Last name is required." };
    }

    // If Mailchimp is enabled and configured, push directly to Mailchimp Audience
    if (row.enabled && row.audience_id && row.encrypted_api_key) {
      const apiKey = decryptApiKey(row.encrypted_api_key);
      const dc = row.server_prefix || (apiKey ? extractServerPrefix(apiKey) : "");

      if (!apiKey || !dc) {
        return {
          success: false,
          error: "Mailchimp configuration is incomplete. Please contact support.",
        };
      }

      const subscriberHash = crypto
        .createHash("md5")
        .update(data.email.toLowerCase())
        .digest("hex");

      const endpoint = `https://${dc}.api.mailchimp.com/3.0/lists/${encodeURIComponent(row.audience_id)}/members/${subscriberHash}`;
      const authHeader = `Basic ${Buffer.from(`anystring:${apiKey}`).toString("base64")}`;

      const mergeFields: Record<string, string> = {};
      if (data.firstName) mergeFields["FNAME"] = data.firstName;
      if (data.lastName) mergeFields["LNAME"] = data.lastName;

      try {
        const resp = await fetch(endpoint, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: authHeader,
          },
          body: JSON.stringify({
            email_address: data.email,
            status_if_new: row.double_opt_in ? "pending" : "subscribed",
            merge_fields: mergeFields,
          }),
        });

        if (!resp.ok) {
          const errBody = await resp.json().catch(() => ({}));
          console.error("[Mailchimp] API error:", resp.status, errBody?.detail || errBody?.title);
          return {
            success: false,
            error: "Could not complete subscription right now. Please try again.",
          };
        }

        return { success: true, via: "mailchimp" };
      } catch (err: any) {
        console.error("[Mailchimp] Network error:", err?.message || err);
        return {
          success: false,
          error: "Network error while subscribing. Please try again.",
        };
      }
    }

    // Fallback to existing contact notification flow when Mailchimp is not yet enabled
    const fullName = [data.firstName, data.lastName].filter(Boolean).join(" ") || "Newsletter Subscriber";
    const fallbackRes = await processContactSubmission({
      name: fullName,
      email: data.email,
      source: data.source,
      formType: "Newsletter Subscription",
      subject: `New Newsletter Subscription: ${data.email}`,
      message: "User subscribed to Mind Your Business quarterly newsletter.",
    });

    if (fallbackRes?.success === false) {
      return { success: false, error: fallbackRes.error || "Subscription failed." };
    }

    return { success: true, via: "contact" };
  });
