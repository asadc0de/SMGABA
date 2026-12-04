import { createFileRoute } from "@tanstack/react-router";
import { getEnvVar } from "@/lib/supabase.server";
import { processContactSubmission } from "@/lib/contact.server";

interface LeadRequestBody {
  first_name?: string;
  last_name?: string;
  name?: string;
  email?: string;
  phone?: string;
  company?: string;
  companyName?: string;
  message?: string;
  utm_source?: string;
  utm_campaign?: string;
  utm_medium?: string;
  utm_term?: string;
  utm_content?: string;
  source?: string;
  page_url?: string;
}

export const Route = createFileRoute("/api/lead")({
  server: {
    handlers: {
      OPTIONS: async () => {
        return new Response(null, {
          status: 204,
          headers: {
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "POST, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type",
          },
        });
      },
      POST: async ({ request }) => {
        let body: LeadRequestBody = {};
        try {
          body = (await request.json()) as LeadRequestBody;
        } catch {
          return Response.json({ error: "Invalid JSON body" }, { status: 400 });
        }

        const email = String(body.email || "").trim();
        const phone = String(body.phone || "").trim();

        if (!email && !phone) {
          return Response.json({ error: "Missing contact info" }, { status: 400 });
        }

        const DEFAULT_GHL_WEBHOOK_URL =
          "https://services.leadconnectorhq.com/hooks/alMdYzg6xxgrIPPm5GHI/webhook-trigger/ObAJIRTwOLIIxSgLfDBv";
        const ghlUrl =
          getEnvVar("GHL_WEBHOOK_URL") ||
          process.env["GHL_WEBHOOK_URL"] ||
          DEFAULT_GHL_WEBHOOK_URL;
        let ghlSent = false;

        if (ghlUrl && ghlUrl.trim()) {
          try {
            const firstName =
              body.first_name || (body.name ? String(body.name).trim().split(/\s+/)[0] : "");
            const lastName =
              body.last_name ||
              (body.name ? String(body.name).trim().split(/\s+/).slice(1).join(" ") : "");

            const ghlResponse = await fetch(ghlUrl.trim(), {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                first_name: firstName,
                last_name: lastName,
                email,
                phone,
                company: body.company || body.companyName || "",
                message: body.message || "",
                utm_source: body.utm_source || "",
                utm_campaign: body.utm_campaign || "",
                utm_medium: body.utm_medium || "",
                utm_term: body.utm_term || "",
                utm_content: body.utm_content || "",
                source: body.source || "Landing Page – Bookkeeping",
                page_url: body.page_url || request.headers.get("referer") || "",
              }),
            });
            ghlSent = ghlResponse.ok;
          } catch (err) {
            console.error("[GHL Webhook Error]", err);
          }
        }

        // Also record internally in noCRM and send email notification
        const clientIp =
          request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
          request.headers.get("x-real-ip")?.trim() ||
          "unknown-ip";

        const fullName =
          `${body.first_name || ""} ${body.last_name || ""}`.trim() ||
          body.name ||
          email ||
          phone;

        try {
          await processContactSubmission(
            {
              name: fullName,
              email: email || "no-email@smgaba.com",
              phone,
              ...(body.company || body.companyName
                ? { companyName: body.company || body.companyName }
                : {}),
              message: body.message || "Lead submitted from PPC Landing Page",
              source: body.source || "Landing Page – Bookkeeping",
              formType: "PPC Landing Page Lead",
            },
            clientIp,
          );
        } catch (internalErr) {
          console.error("[Internal Lead Submission Warning]", internalErr);
        }

        return Response.json({ ok: true, success: true, ghlSent }, { status: 200 });
      },
    },
  },
});
