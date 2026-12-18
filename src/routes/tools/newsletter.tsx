import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect, useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  LayoutDashboard,
  Lock,
  Eye,
  EyeOff,
  Copy,
  Plus,
  Save,
  Trash2,
  Download,
  BarChart3,
  HelpCircle,
  FileText,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ShieldCheck,
  RefreshCw,
  Mail,
  KeyRound,
  ChevronUp,
  ChevronDown,
} from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { verifyAdminPassword } from "@/lib/webinar-redirects";
import {
  getNewsletterAdminOverview,
  saveNewsletterEdition,
  duplicateNewsletterEdition,
  deleteNewsletterEdition,
  saveNewsletterQuizQuestion,
  deleteNewsletterQuizQuestion,
  getNewsletterSurveyAnalytics,
  purgeExpiredSurveyComments,
  uploadNewsletterPdf,
  type NewsletterSurveyAnalytics,
} from "@/lib/newsletter.server";
import {
  getMailchimpAdminSettings,
  saveMailchimpAdminSettings,
  type MailchimpAdminSettingsView,
} from "@/lib/mailchimp.server";
import type {
  NewsletterEdition,
  NewsletterQuizQuestion,
  NewsletterSection,
} from "@/data/newsletterInaugural";
import { NewsletterSectionEditor } from "@/components/newsletter/NewsletterSectionEditor";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/tools/newsletter")({
  head: () => ({
    meta: [
      { title: "Newsletter CMS & Survey Dashboard | SMG ABA" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: NewsletterAdminPage,
});

const AUTH_STORAGE_KEY = "smg_tools_admin_pw";

type AdminTab = "editions" | "quiz" | "survey" | "mailchimp";

function escapeCsvCell(val: string | null | undefined): string {
  const s = String(val ?? "");
  if (s.includes(",") || s.includes('"') || s.includes("\n") || s.includes("\r")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function NewsletterAdminPage() {
  const [adminPassword, setAdminPassword] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [authError, setAuthError] = useState("");

  const [activeTab, setActiveTab] = useState<AdminTab>("editions");
  const [isLoading, setIsLoading] = useState(false);
  const [editions, setEditions] = useState<NewsletterEdition[]>([]);
  const [questions, setQuestions] = useState<NewsletterQuizQuestion[]>([]);
  const [tablesReady, setTablesReady] = useState(true);

  // Selected edition for editing
  const [editingEdition, setEditingEdition] = useState<NewsletterEdition | null>(null);
  const [isSavingEdition, setIsSavingEdition] = useState(false);
  const [isUploadingPdf, setIsUploadingPdf] = useState(false);
  const [expandedSectionId, setExpandedSectionId] = useState<string>("");

  // Quiz bank state
  const [quizFilterEditionId, setQuizFilterEditionId] = useState<string>("");
  const [editingQuestion, setEditingQuestion] = useState<NewsletterQuizQuestion | null>(null);
  const [isSavingQuestion, setIsSavingQuestion] = useState(false);

  // Survey analytics state
  const [surveyEditionId, setSurveyEditionId] = useState<string>("");
  const [analytics, setAnalytics] = useState<NewsletterSurveyAnalytics | null>(null);
  const [isLoadingAnalytics, setIsLoadingAnalytics] = useState(false);

  // Mailchimp encrypted settings state
  const [mcSettings, setMcSettings] = useState<MailchimpAdminSettingsView>({
    audienceId: "",
    serverPrefix: "",
    hasApiKey: false,
    apiKeyLast4: "",
    requireFirstName: false,
    requireLastName: false,
    doubleOptIn: false,
    enabled: false,
  });
  const [mcApiKeyInput, setMcApiKeyInput] = useState("");
  const [showMcApiKey, setShowMcApiKey] = useState(false);
  const [isSavingMc, setIsSavingMc] = useState(false);

  const loadOverview = async (pw: string) => {
    setIsLoading(true);
    try {
      const res = await getNewsletterAdminOverview({ data: { adminPassword: pw } });
      if (!res.authorized) {
        setIsAuthenticated(false);
        setAuthError("Invalid password.");
        return;
      }
      setEditions(res.editions);
      setQuestions(res.questions);
      setTablesReady(res.tablesReady);
      if (res.editions.length > 0 && res.editions[0]) {
        const firstId = res.editions[0].id;
        setQuizFilterEditionId((prev) => prev || firstId);
        setSurveyEditionId((prev) => prev || firstId);
      }
      const mcRes = await getMailchimpAdminSettings({ data: { adminPassword: pw } });
      if (mcRes.authorized && mcRes.settings) {
        setMcSettings(mcRes.settings);
      }
    } catch {
      toast.error("Failed to load newsletter admin data.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const saved =
      typeof window !== "undefined"
        ? sessionStorage.getItem(AUTH_STORAGE_KEY) ||
          localStorage.getItem(AUTH_STORAGE_KEY) ||
          ""
        : "";
    if (saved) {
      verifyAdminPassword({ data: { password: saved } })
        .then((res) => {
          if (res?.valid) {
            setAdminPassword(saved);
            setIsAuthenticated(true);
            loadOverview(saved);
          }
        })
        .finally(() => setIsCheckingAuth(false));
    } else {
      setIsCheckingAuth(false);
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    const res = await verifyAdminPassword({ data: { password: passwordInput } });
    if (res?.valid) {
      sessionStorage.setItem(AUTH_STORAGE_KEY, passwordInput);
      localStorage.setItem(AUTH_STORAGE_KEY, passwordInput);
      setAdminPassword(passwordInput);
      setIsAuthenticated(true);
      loadOverview(passwordInput);
    } else {
      setAuthError("Incorrect admin password.");
    }
  };

  const loadSurveyAnalytics = async (edId: string) => {
    if (!edId || !adminPassword) return;
    setIsLoadingAnalytics(true);
    try {
      const res = await getNewsletterSurveyAnalytics({
        data: { adminPassword, editionId: edId },
      });
      if (res.authorized && res.analytics) {
        setAnalytics(res.analytics);
      }
    } catch {
      toast.error("Failed to load survey analytics.");
    } finally {
      setIsLoadingAnalytics(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated && activeTab === "survey" && surveyEditionId) {
      loadSurveyAnalytics(surveyEditionId);
    }
  }, [isAuthenticated, activeTab, surveyEditionId]);

  const handleDuplicateEdition = async (sourceId: string) => {
    const res = await duplicateNewsletterEdition({
      data: { adminPassword, sourceEditionId: sourceId },
    });
    if (res.success && res.edition) {
      toast.success(`Duplicated into draft: ${res.edition.issue_label}`);
      await loadOverview(adminPassword);
      setEditingEdition(res.edition);
    } else {
      toast.error(res.error || "Failed to duplicate edition.");
    }
  };

  const handleSaveEdition = async () => {
    if (!editingEdition) return;
    setIsSavingEdition(true);
    try {
      const res = await saveNewsletterEdition({
        data: { adminPassword, edition: editingEdition },
      });
      if (res.success) {
        toast.success("Newsletter edition saved.");
        await loadOverview(adminPassword);
      } else {
        toast.error(res.error || "Failed to save edition.");
      }
    } finally {
      setIsSavingEdition(false);
    }
  };

  const handleUploadPdf = async (file: File) => {
    if (!editingEdition) return;
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      toast.error("Please select a valid PDF file.");
      return;
    }
    setIsUploadingPdf(true);
    try {
      const base64Data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = String(reader.result || "");
          resolve(result.includes(",") ? result.split(",")[1] || "" : result);
        };
        reader.onerror = () => reject(new Error("Failed to read file"));
        reader.readAsDataURL(file);
      });
      const res = await uploadNewsletterPdf({
        data: {
          adminPassword,
          fileName: file.name,
          base64Data,
        },
      });
      if (res.success && res.url) {
        setEditingEdition({ ...editingEdition, pdf_url: res.url });
        toast.success("PDF uploaded! Click Save Changes to publish the link.");
      } else {
        toast.error(res.error || "Failed to upload PDF.");
      }
    } catch {
      toast.error("Error reading or uploading PDF file.");
    } finally {
      setIsUploadingPdf(false);
    }
  };

  const handleToggleStatus = async (ed: NewsletterEdition) => {
    const nextStatus = ed.status === "published" ? "draft" : "published";
    const res = await saveNewsletterEdition({
      data: { adminPassword, edition: { ...ed, status: nextStatus } },
    });
    if (res.success) {
      toast.success(`Edition marked as ${nextStatus}.`);
      await loadOverview(adminPassword);
    } else {
      toast.error(res.error || "Failed to update status.");
    }
  };

  const handleDeleteEdition = async (ed: NewsletterEdition) => {
    if (!window.confirm(`Delete "${ed.issue_label}"? This cannot be undone.`)) return;
    const res = await deleteNewsletterEdition({
      data: { adminPassword, editionId: ed.id },
    });
    if (res.success) {
      toast.success("Edition deleted.");
      if (editingEdition?.id === ed.id) setEditingEdition(null);
      await loadOverview(adminPassword);
    } else {
      toast.error(res.error || "Failed to delete edition.");
    }
  };

  const handleToggleQuestionEnabled = async (q: NewsletterQuizQuestion) => {
    const res = await saveNewsletterQuizQuestion({
      data: { adminPassword, question: { ...q, enabled: !q.enabled } },
    });
    if (res.success) {
      toast.success(`${q.industry_label} ${!q.enabled ? "enabled" : "disabled"}.`);
      await loadOverview(adminPassword);
    } else {
      toast.error(res.error || "Failed to update question.");
    }
  };

  const handleSaveQuestion = async () => {
    if (!editingQuestion) return;
    setIsSavingQuestion(true);
    try {
      const res = await saveNewsletterQuizQuestion({
        data: { adminPassword, question: editingQuestion },
      });
      if (res.success) {
        toast.success("Quiz question saved.");
        setEditingQuestion(null);
        await loadOverview(adminPassword);
      } else {
        toast.error(res.error || "Failed to save quiz question.");
      }
    } finally {
      setIsSavingQuestion(false);
    }
  };

  const handleDeleteQuestion = async (q: NewsletterQuizQuestion) => {
    if (!window.confirm(`Delete quiz record for "${q.industry_label}"?`)) return;
    const res = await deleteNewsletterQuizQuestion({
      data: { adminPassword, questionId: q.id },
    });
    if (res.success) {
      toast.success("Quiz question deleted.");
      await loadOverview(adminPassword);
    } else {
      toast.error(res.error || "Failed to delete question.");
    }
  };

  const handleExportCsv = () => {
    if (!analytics || analytics.csvRows.length === 0) {
      toast.info("No survey responses to export for this edition.");
      return;
    }
    const headers = [
      "submission_id",
      "edition_id",
      "poll_option_id",
      "poll_option_label",
      "owner_comment",
      "submitted_at_utc",
    ];
    const lines = [
      headers.join(","),
      ...analytics.csvRows.map((r) =>
        [
          escapeCsvCell(r.submission_id),
          escapeCsvCell(r.edition_id),
          escapeCsvCell(r.poll_option_id),
          escapeCsvCell(r.poll_option_label),
          escapeCsvCell(r.owner_comment),
          escapeCsvCell(r.submitted_at),
        ].join(","),
      ),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `mind-your-business-survey-${analytics.editionId}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePurgeExpired = async () => {
    const res = await purgeExpiredSurveyComments({ data: { adminPassword } });
    if (res.success) {
      toast.success(
        `Purged ${res.purgedCount || 0} raw comment(s) older than 12 months. Aggregate counts retained.`,
      );
      loadSurveyAnalytics(surveyEditionId);
    } else {
      toast.error(res.error || "Purge failed.");
    }
  };

  const handleSaveMailchimp = async (clearKey = false) => {
    setIsSavingMc(true);
    try {
      const res = await saveMailchimpAdminSettings({
        data: {
          adminPassword,
          audienceId: mcSettings.audienceId,
          serverPrefix: mcSettings.serverPrefix,
          apiKey: clearKey ? "" : mcApiKeyInput,
          clearApiKey: clearKey,
          requireFirstName: mcSettings.requireFirstName,
          requireLastName: mcSettings.requireLastName,
          doubleOptIn: mcSettings.doubleOptIn,
          enabled: mcSettings.enabled,
        },
      });
      if (res.success && res.settings) {
        setMcSettings(res.settings);
        setMcApiKeyInput("");
        toast.success(
          clearKey
            ? "Mailchimp API key cleared."
            : "Mailchimp settings encrypted and saved.",
        );
      } else {
        toast.error(res.error || "Failed to save Mailchimp settings.");
      }
    } finally {
      setIsSavingMc(false);
    }
  };

  const filteredQuestions = useMemo(
    () =>
      questions.filter(
        (q) => !quizFilterEditionId || q.edition_id === quizFilterEditionId,
      ),
    [questions, quizFilterEditionId],
  );

  const updateSectionField = (
    sectionId: string,
    updater: (sec: NewsletterSection) => NewsletterSection,
  ) => {
    if (!editingEdition) return;
    setEditingEdition({
      ...editingEdition,
      sections: editingEdition.sections.map((s) =>
        s.id === sectionId ? updater(s) : s,
      ),
    });
  };

  if (isCheckingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="size-8 animate-spin text-[#375896]" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center px-4 py-16">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
            <div className="flex items-center gap-3 text-[#375896]">
              <Lock className="size-6" />
              <h1 className="text-xl font-bold text-slate-900">
                Newsletter CMS &amp; Marketing Dashboard
              </h1>
            </div>
            <p className="mt-2 text-sm text-slate-600">
              Sign in with the SMG internal admin password to manage Mind Your Business
              editions, Industry IQ quiz records, and Business Pulse survey results.
            </p>
            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <Label htmlFor="nl-admin-pw">Admin Password</Label>
                <div className="relative mt-1.5">
                  <Input
                    id="nl-admin-pw"
                    type={showPassword ? "text" : "password"}
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </div>
              {authError && (
                <p className="text-xs font-medium text-rose-600">{authError}</p>
              )}
              <Button type="submit" className="w-full bg-[#375896] hover:bg-[#2c477a]">
                Sign In
              </Button>
            </form>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Header />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#375896]">
              <ShieldCheck className="size-4" />
              <span>Protected Marketing &amp; Admin Workspace</span>
            </div>
            <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900">
              Mind Your Business — CMS &amp; Survey Hub
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <LayoutDashboard className="size-4" />
              Admin Command Center
            </Link>
            <Button
              variant="outline"
              size="sm"
              onClick={() => loadOverview(adminPassword)}
              disabled={isLoading}
            >
              <RefreshCw className={cn("size-4 mr-1.5", isLoading && "animate-spin")} />
              Refresh
            </Button>
          </div>
        </div>

        {!tablesReady && (
          <div className="mt-4 flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs sm:text-sm text-amber-900">
            <AlertCircle className="size-5 shrink-0 text-amber-600" />
            <div>
              <strong>Local Fallback Active:</strong> Run{" "}
              <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-xs">
                supabase/migrations/create_newsletter_tables.sql
              </code>{" "}
              in your Supabase SQL Editor to persist editions, quiz records, and survey
              responses in Supabase PostgreSQL.
            </div>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="mt-6 flex flex-wrap gap-2 border-b border-slate-200 pb-4">
          <button
            type="button"
            onClick={() => setActiveTab("editions")}
            className={cn(
              "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors",
              activeTab === "editions"
                ? "bg-[#375896] text-white"
                : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100",
            )}
          >
            <FileText className="size-4" />
            Editions &amp; CMS ({editions.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("quiz")}
            className={cn(
              "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors",
              activeTab === "quiz"
                ? "bg-[#375896] text-white"
                : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100",
            )}
          >
            <HelpCircle className="size-4" />
            Industry IQ Quiz Bank ({questions.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("survey")}
            className={cn(
              "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors",
              activeTab === "survey"
                ? "bg-[#375896] text-white"
                : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100",
            )}
          >
            <BarChart3 className="size-4" />
            Business Pulse &amp; Owner&apos;s Corner
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("mailchimp")}
            className={cn(
              "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors",
              activeTab === "mailchimp"
                ? "bg-[#375896] text-white"
                : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100",
            )}
          >
            <Mail className="size-4" />
            Mailchimp Settings
          </button>
        </div>

        {/* TAB 1: EDITIONS & CMS */}
        {activeTab === "editions" && (
          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            {/* Editions List */}
            <div className="lg:col-span-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900">Quarterly Editions</h2>
              </div>

              {editions.map((ed) => (
                <div
                  key={ed.id}
                  className={cn(
                    "rounded-xl border bg-white p-5 shadow-sm transition-all",
                    editingEdition?.id === ed.id
                      ? "border-[#375896] ring-1 ring-[#375896]"
                      : "border-slate-200",
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span
                        className={cn(
                          "inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase",
                          ed.status === "published"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800",
                        )}
                      >
                        {ed.status}
                      </span>
                      <h3 className="mt-2 font-bold text-slate-900">{ed.issue_label}</h3>
                      <p className="text-xs text-slate-500">
                        VOL. {ed.volume} | ISSUE {ed.issue_number} · /{ed.slug}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setEditingEdition(JSON.parse(JSON.stringify(ed)))}
                    >
                      Edit Content
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDuplicateEdition(ed.id)}
                    >
                      <Copy className="size-3.5 mr-1" />
                      Duplicate
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleToggleStatus(ed)}
                    >
                      {ed.status === "published" ? "Unpublish" : "Publish"}
                    </Button>
                    <a
                      href={`/resources/newsletter/${ed.slug}${ed.status !== "published" ? "?preview=true" : ""}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-[#375896] hover:bg-slate-50"
                    >
                      {ed.status === "published" ? "View Live" : "Preview Draft"}
                      <ExternalLink className="size-3" />
                    </a>
                    {editions.length > 1 && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-rose-600 hover:text-rose-700"
                        onClick={() => handleDeleteEdition(ed)}
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Structured Edition Editor */}
            <div className="lg:col-span-7">
              {!editingEdition ? (
                <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
                  Select an edition on the left and click <strong>Edit Content</strong> to
                  customize headings, sections, KPI cards, events, SEO fields, or duplicate
                  an issue for a new quarter.
                </div>
              ) : (
                <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
                    <div>
                      <h2 className="text-lg font-bold text-slate-900">
                        Editing: {editingEdition.issue_label}
                      </h2>
                      <p className="text-xs text-slate-500">ID: {editingEdition.id}</p>
                    </div>
                    <Button
                      onClick={handleSaveEdition}
                      disabled={isSavingEdition}
                      className="bg-[#375896] hover:bg-[#2c477a]"
                    >
                      {isSavingEdition ? (
                        <Loader2 className="size-4 mr-1.5 animate-spin" />
                      ) : (
                        <Save className="size-4 mr-1.5" />
                      )}
                      Save Changes
                    </Button>
                  </div>

                  {/* Issue Metadata & SEO */}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <Label>Issue Title</Label>
                      <Input
                        value={editingEdition.title}
                        onChange={(e) =>
                          setEditingEdition({ ...editingEdition, title: e.target.value })
                        }
                      />
                    </div>
                    <div>
                      <Label>Issue Label (e.g. Q1 Issue | March 2027)</Label>
                      <Input
                        value={editingEdition.issue_label}
                        onChange={(e) =>
                          setEditingEdition({
                            ...editingEdition,
                            issue_label: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div>
                      <Label>URL Slug</Label>
                      <Input
                        value={editingEdition.slug}
                        onChange={(e) =>
                          setEditingEdition({ ...editingEdition, slug: e.target.value })
                        }
                      />
                    </div>
                    <div>
                      <Label>Publish Date</Label>
                      <Input
                        type="date"
                        value={editingEdition.publish_date}
                        onChange={(e) =>
                          setEditingEdition({
                            ...editingEdition,
                            publish_date: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div>
                      <Label>Volume</Label>
                      <Input
                        value={editingEdition.volume}
                        onChange={(e) =>
                          setEditingEdition({ ...editingEdition, volume: e.target.value })
                        }
                      />
                    </div>
                    <div>
                      <Label>Issue Number</Label>
                      <Input
                        value={editingEdition.issue_number}
                        onChange={(e) =>
                          setEditingEdition({
                            ...editingEdition,
                            issue_number: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <Label>Subtitle</Label>
                      <Input
                        value={editingEdition.subtitle}
                        onChange={(e) =>
                          setEditingEdition({
                            ...editingEdition,
                            subtitle: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div>
                      <Label>Cover Image URL</Label>
                      <Input
                        value={editingEdition.cover_image_url}
                        onChange={(e) =>
                          setEditingEdition({
                            ...editingEdition,
                            cover_image_url: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div>
                      <Label>Cover Image Alt Text</Label>
                      <Input
                        value={editingEdition.cover_image_alt}
                        onChange={(e) =>
                          setEditingEdition({
                            ...editingEdition,
                            cover_image_alt: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div>
                      <Label>Cover Eyebrow</Label>
                      <Input
                        value={editingEdition.eyebrow}
                        onChange={(e) =>
                          setEditingEdition({
                            ...editingEdition,
                            eyebrow: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div>
                      <Label>Cover Artwork Caption</Label>
                      <Input
                        value={editingEdition.cover_caption}
                        onChange={(e) =>
                          setEditingEdition({
                            ...editingEdition,
                            cover_caption: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div>
                      <Label>Footer Tagline</Label>
                      <Input
                        value={editingEdition.footer_tagline}
                        onChange={(e) =>
                          setEditingEdition({
                            ...editingEdition,
                            footer_tagline: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div>
                      <Label>Publish Status</Label>
                      <select
                        value={editingEdition.status}
                        onChange={(e) =>
                          setEditingEdition({
                            ...editingEdition,
                            status: e.target.value as "draft" | "published" | "archived",
                          })
                        }
                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      >
                        <option value="draft">Draft</option>
                        <option value="published">Published</option>
                        <option value="archived">Archived</option>
                      </select>
                    </div>
                    <div>
                      <Label>Canonical URL</Label>
                      <Input
                        value={editingEdition.canonical_url}
                        onChange={(e) =>
                          setEditingEdition({
                            ...editingEdition,
                            canonical_url: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div>
                      <Label>Social Share Image URL</Label>
                      <Input
                        value={editingEdition.social_image_url}
                        onChange={(e) =>
                          setEditingEdition({
                            ...editingEdition,
                            social_image_url: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="sm:col-span-2 rounded-lg border border-slate-200 bg-slate-50/70 p-4 space-y-2.5">
                      <Label>Downloadable PDF Edition (Optional)</Label>
                      <p className="text-xs text-slate-500">
                        Upload a PDF (e.g., Canva export) or paste a PDF URL so readers can
                        download this edition directly from the Archive and issue page.
                      </p>
                      <div className="flex flex-col sm:flex-row gap-2.5">
                        <Input
                          placeholder="https://... or upload PDF"
                          value={editingEdition.pdf_url || ""}
                          onChange={(e) =>
                            setEditingEdition({
                              ...editingEdition,
                              pdf_url: e.target.value,
                            })
                          }
                        />
                        <label className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                          {isUploadingPdf ? (
                            <Loader2 className="size-3.5 animate-spin" />
                          ) : (
                            <Download className="size-3.5" />
                          )}
                          <span>{isUploadingPdf ? "Uploading..." : "Upload PDF"}</span>
                          <input
                            type="file"
                            accept="application/pdf,.pdf"
                            className="hidden"
                            disabled={isUploadingPdf}
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) handleUploadPdf(f);
                              e.target.value = "";
                            }}
                          />
                        </label>
                      </div>
                    </div>
                    <div className="sm:col-span-2">
                      <Label>SEO Title</Label>
                      <Input
                        value={editingEdition.seo_title}
                        onChange={(e) =>
                          setEditingEdition({
                            ...editingEdition,
                            seo_title: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <Label>SEO Description</Label>
                      <textarea
                        rows={2}
                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                        value={editingEdition.seo_description}
                        onChange={(e) =>
                          setEditingEdition({
                            ...editingEdition,
                            seo_description: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>

                  {/* Ordered Sections Editor */}
                  <div className="border-t border-slate-200 pt-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700">
                        Ordered Sections ({editingEdition.sections.length})
                      </h3>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          const nextNum = String(
                            editingEdition.sections.length + 1,
                          ).padStart(2, "0");
                          const newId = `custom-${Date.now()}`;
                          const newSection: NewsletterSection = {
                            id: newId,
                            type: "custom_article",
                            numberLabel: `${nextNum} / NEW UPDATE`,
                            navLabel: `${nextNum} New Update`,
                            heading: "New Section Heading",
                            introParagraphs: ["Add your section introduction here..."],
                            bulletHeading: "Key Steps or Highlights:",
                            bullets: ["First bullet point"],
                            bodyParagraphs: [],
                            callout: {
                              title: "Note / Reminder:",
                              text: "",
                            },
                            ctaButton: {
                              label: "",
                              url: "",
                            },
                            sources: [],
                          };
                          setEditingEdition({
                            ...editingEdition,
                            sections: [...editingEdition.sections, newSection],
                          });
                          setExpandedSectionId(newId);
                        }}
                      >
                        <Plus className="size-3.5 mr-1" />
                        Add New Section
                      </Button>
                    </div>
                    <div className="space-y-3">
                      {editingEdition.sections.map((sec, sIdx) => {
                        const isOpen = expandedSectionId === sec.id;
                        const moveSection = (dir: -1 | 1) => {
                          const targetIdx = sIdx + dir;
                          if (
                            targetIdx < 0 ||
                            targetIdx >= editingEdition.sections.length
                          ) {
                            return;
                          }
                          const next = [...editingEdition.sections];
                          const [item] = next.splice(sIdx, 1);
                          if (item) {
                            next.splice(targetIdx, 0, item);
                            setEditingEdition({ ...editingEdition, sections: next });
                          }
                        };

                        return (
                          <div
                            key={sec.id}
                            className="rounded-lg border border-slate-200 bg-slate-50/70"
                          >
                            <div className="flex items-center justify-between gap-2 px-4 py-3">
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedSectionId(isOpen ? "" : sec.id)
                                }
                                className="flex-1 text-left text-sm font-semibold text-slate-900"
                              >
                                {sec.numberLabel} — {sec.heading}
                              </button>
                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => moveSection(-1)}
                                  disabled={sIdx === 0}
                                  className="rounded p-1 text-slate-500 hover:bg-slate-200 disabled:opacity-30"
                                  aria-label="Move section up"
                                >
                                  <ChevronUp className="size-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => moveSection(1)}
                                  disabled={
                                    sIdx === editingEdition.sections.length - 1
                                  }
                                  className="rounded p-1 text-slate-500 hover:bg-slate-200 disabled:opacity-30"
                                  aria-label="Move section down"
                                >
                                  <ChevronDown className="size-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setExpandedSectionId(isOpen ? "" : sec.id)
                                  }
                                  className="ml-2 text-xs font-semibold text-[#375896] hover:underline"
                                >
                                  {isOpen ? "Collapse" : "Edit"}
                                </button>
                                {sec.type === "custom_article" && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (
                                        window.confirm(
                                          `Remove section "${sec.heading}"?`,
                                        )
                                      ) {
                                        setEditingEdition({
                                          ...editingEdition,
                                          sections: editingEdition.sections.filter(
                                            (s) => s.id !== sec.id,
                                          ),
                                        });
                                      }
                                    }}
                                    className="ml-1 rounded p-1 text-rose-600 hover:bg-rose-50"
                                    aria-label="Delete custom section"
                                  >
                                    <Trash2 className="size-3.5" />
                                  </button>
                                )}
                              </div>
                            </div>

                            {isOpen && (
                              <NewsletterSectionEditor
                                section={sec}
                                onChange={(updated) =>
                                  updateSectionField(sec.id, () => updated)
                                }
                              />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: INDUSTRY IQ QUIZ BANK */}
        {activeTab === "quiz" && (
          <div className="mt-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Label htmlFor="quiz-ed-filter">Edition:</Label>
                <select
                  id="quiz-ed-filter"
                  value={quizFilterEditionId}
                  onChange={(e) => setQuizFilterEditionId(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  {editions.map((ed) => (
                    <option key={ed.id} value={ed.id}>
                      {ed.issue_label}
                    </option>
                  ))}
                </select>
              </div>

              <Button
                onClick={() =>
                  setEditingQuestion({
                    id: `iq-${Date.now()}`,
                    edition_id: quizFilterEditionId || editions[0]?.id || "",
                    sort_order: filteredQuestions.length + 1,
                    industry_label: "",
                    question: "",
                    choices: [
                      { id: "A", text: "" },
                      { id: "B", text: "" },
                      { id: "C", text: "" },
                      { id: "D", text: "" },
                    ],
                    correct_choice_id: "A",
                    explanation: "",
                    metric_definition: "",
                    population_geography: "",
                    observation_year: "",
                    source_title: "",
                    source_url: "",
                    enabled: true,
                  })
                }
                className="bg-[#375896] hover:bg-[#2c477a]"
              >
                <Plus className="size-4 mr-1.5" />
                Add Quiz Question
              </Button>
            </div>

            {editingQuestion && (
              <div className="rounded-xl border border-[#375896] bg-white p-6 shadow-sm space-y-4">
                <h3 className="text-base font-bold text-slate-900">
                  {editingQuestion.industry_label || "New Industry IQ Question"}
                </h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label>Industry Label</Label>
                    <Input
                      value={editingQuestion.industry_label}
                      onChange={(e) =>
                        setEditingQuestion({
                          ...editingQuestion,
                          industry_label: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div>
                    <Label>Correct Choice</Label>
                    <select
                      value={editingQuestion.correct_choice_id}
                      onChange={(e) =>
                        setEditingQuestion({
                          ...editingQuestion,
                          correct_choice_id: e.target.value as "A" | "B" | "C" | "D",
                        })
                      }
                      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    >
                      <option value="A">A</option>
                      <option value="B">B</option>
                      <option value="C">C</option>
                      <option value="D">D</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <Label>Question</Label>
                    <textarea
                      rows={2}
                      className="w-full rounded-md border border-input px-3 py-2 text-sm"
                      value={editingQuestion.question}
                      onChange={(e) =>
                        setEditingQuestion({
                          ...editingQuestion,
                          question: e.target.value,
                        })
                      }
                    />
                  </div>
                  {editingQuestion.choices.map((c, idx) => (
                    <div key={c.id}>
                      <Label>Choice {c.id}</Label>
                      <Input
                        value={c.text}
                        onChange={(e) => {
                          const next = [...editingQuestion.choices];
                          next[idx] = { ...c, text: e.target.value };
                          setEditingQuestion({ ...editingQuestion, choices: next });
                        }}
                      />
                    </div>
                  ))}
                  <div className="sm:col-span-2">
                    <Label>Explanatory Benchmark Context</Label>
                    <textarea
                      rows={2}
                      className="w-full rounded-md border border-input px-3 py-2 text-sm"
                      value={editingQuestion.explanation}
                      onChange={(e) =>
                        setEditingQuestion({
                          ...editingQuestion,
                          explanation: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div>
                    <Label>Metric Definition</Label>
                    <Input
                      value={editingQuestion.metric_definition || ""}
                      onChange={(e) =>
                        setEditingQuestion({
                          ...editingQuestion,
                          metric_definition: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div>
                    <Label>Population / Geography</Label>
                    <Input
                      value={editingQuestion.population_geography || ""}
                      onChange={(e) =>
                        setEditingQuestion({
                          ...editingQuestion,
                          population_geography: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div>
                    <Label>Observation Year</Label>
                    <Input
                      value={editingQuestion.observation_year || ""}
                      onChange={(e) =>
                        setEditingQuestion({
                          ...editingQuestion,
                          observation_year: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div>
                    <Label>Source Title</Label>
                    <Input
                      value={editingQuestion.source_title}
                      onChange={(e) =>
                        setEditingQuestion({
                          ...editingQuestion,
                          source_title: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Label>Source URL</Label>
                    <Input
                      value={editingQuestion.source_url}
                      onChange={(e) =>
                        setEditingQuestion({
                          ...editingQuestion,
                          source_url: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={handleSaveQuestion}
                    disabled={isSavingQuestion}
                    className="bg-[#375896] hover:bg-[#2c477a]"
                  >
                    Save Question
                  </Button>
                  <Button variant="outline" onClick={() => setEditingQuestion(null)}>
                    Cancel
                  </Button>
                </div>
              </div>
            )}

            <div className="grid gap-4 md:grid-cols-2">
              {filteredQuestions.map((q) => (
                <div
                  key={q.id}
                  className={cn(
                    "rounded-xl border bg-white p-5 shadow-sm",
                    q.enabled ? "border-slate-200" : "border-slate-200 opacity-60",
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-[#375896]">
                        {q.industry_label}
                      </span>
                      <p className="mt-1 text-sm font-semibold text-slate-900">
                        {q.question}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleQuestionEnabled(q)}
                      className={cn(
                        "shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase",
                        q.enabled
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-slate-200 text-slate-700",
                      )}
                    >
                      {q.enabled ? "Enabled" : "Disabled"}
                    </button>
                  </div>
                  <p className="mt-2 text-xs text-slate-600">
                    Correct: <strong>{q.correct_choice_id}</strong> ·{" "}
                    {q.source_title}
                  </p>
                  <div className="mt-4 flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setEditingQuestion(JSON.parse(JSON.stringify(q)))}
                    >
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-rose-600"
                      onClick={() => handleDeleteQuestion(q)}
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: BUSINESS PULSE & OWNER'S CORNER ANALYTICS */}
        {activeTab === "survey" && (
          <div className="mt-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Label htmlFor="survey-ed-filter">Filter by Edition:</Label>
                <select
                  id="survey-ed-filter"
                  value={surveyEditionId}
                  onChange={(e) => setSurveyEditionId(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  {editions.map((ed) => (
                    <option key={ed.id} value={ed.id}>
                      {ed.issue_label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button variant="outline" onClick={handleExportCsv}>
                  <Download className="size-4 mr-1.5" />
                  Export CSV
                </Button>
                {analytics && analytics.expiredRawCount > 0 && (
                  <Button variant="outline" onClick={handlePurgeExpired}>
                    Purge &gt;12mo Comments ({analytics.expiredRawCount})
                  </Button>
                )}
              </div>
            </div>

            {isLoadingAnalytics ? (
              <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
                <Loader2 className="mx-auto size-7 animate-spin text-[#375896]" />
              </div>
            ) : analytics ? (
              <>
                {/* Summary KPI Cards */}
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Total Poll Responses
                    </p>
                    <p className="mt-2 text-3xl font-bold text-[#375896]">
                      {analytics.totalResponses}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Owner&apos;s Corner Comments
                    </p>
                    <p className="mt-2 text-3xl font-bold text-slate-900">
                      {analytics.totalWithComments}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Retention Policy
                    </p>
                    <p className="mt-2 text-sm font-semibold text-emerald-700 flex items-center gap-1.5">
                      <CheckCircle2 className="size-4" />
                      Anonymous · 12-Month Raw Retention
                    </p>
                  </div>
                </div>

                {/* Poll Results Chart + Breakdown */}
                <div className="grid gap-6 lg:grid-cols-12">
                  <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6">
                    <h3 className="text-base font-bold text-slate-900 mb-4">
                      The Business Pulse — Response Distribution
                    </h3>
                    <div className="h-72 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={analytics.aggregates}
                          layout="vertical"
                          margin={{ top: 5, right: 24, left: 10, bottom: 5 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis type="number" allowDecimals={false} />
                          <YAxis
                            type="category"
                            dataKey="label"
                            width={190}
                            tick={{ fontSize: 12 }}
                          />
                          <Tooltip />
                          <Bar dataKey="count" fill="#375896" radius={[0, 6, 6, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6">
                    <h3 className="text-base font-bold text-slate-900 mb-4">
                      Totals &amp; Percentages
                    </h3>
                    <div className="space-y-4">
                      {analytics.aggregates.map((agg) => (
                        <div key={agg.optionId}>
                          <div className="flex justify-between text-xs sm:text-sm font-medium text-slate-800">
                            <span>{agg.label}</span>
                            <span className="font-bold text-[#375896]">
                              {agg.count} ({agg.percentage}%)
                            </span>
                          </div>
                          <div className="mt-1.5 h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#375896]"
                              style={{ width: `${agg.percentage}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Owner's Corner Comments */}
                <div className="rounded-xl border border-slate-200 bg-white p-6">
                  <h3 className="text-base font-bold text-slate-900">
                    The Owner&apos;s Corner — Anonymized Editorial Feedback
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Review and anonymize before sharing collective themes in future editions.
                  </p>

                  {analytics.comments.length === 0 ? (
                    <p className="mt-6 text-sm text-slate-500">
                      No Owner&apos;s Corner comments submitted for this edition yet.
                    </p>
                  ) : (
                    <div className="mt-4 divide-y divide-slate-200">
                      {analytics.comments.map((c) => (
                        <div key={c.id} className="py-4">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                            <span className="rounded-full bg-[#375896]/10 px-2.5 py-0.5 font-semibold text-[#375896]">
                              {c.pollOptionLabel}
                            </span>
                            <span>{new Date(c.submittedAt).toUTCString()}</span>
                          </div>
                          <p className="mt-2 text-sm text-slate-800 leading-relaxed">
                            {c.ownerComment}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            ) : null}
          </div>
        )}

        {/* TAB 4: ENCRYPTED MAILCHIMP CONFIGURATION */}
        {activeTab === "mailchimp" && (
          <div className="mt-6 max-w-2xl">
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
              <div className="border-b border-slate-200 pb-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#375896]">
                  <KeyRound className="size-4" />
                  <span>AES-256-GCM Encrypted Credential Storage</span>
                </div>
                <h2 className="mt-1 text-lg font-bold text-slate-900">
                  Mailchimp Audience &amp; API Configuration
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-slate-600">
                  Paste your Mailchimp API key below. It is encrypted on the server before
                  storage and is never sent back to the browser in plaintext.
                </p>
              </div>

              <div className="space-y-4">
                <label className="flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={mcSettings.enabled}
                    onChange={(e) =>
                      setMcSettings({ ...mcSettings, enabled: e.target.checked })
                    }
                    className="size-4 accent-[#375896]"
                  />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      Enable Mailchimp Sync
                    </p>
                    <p className="text-xs text-slate-500">
                      When enabled, newsletter subscriptions on /resources sync directly to
                      your Mailchimp Audience.
                    </p>
                  </div>
                </label>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="mc-audience-id">Audience (List) ID</Label>
                    <Input
                      id="mc-audience-id"
                      placeholder="e.g. a1b2c3d4e5"
                      value={mcSettings.audienceId}
                      onChange={(e) =>
                        setMcSettings({ ...mcSettings, audienceId: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <Label htmlFor="mc-server-prefix">
                      Server Prefix (auto-detected from key)
                    </Label>
                    <Input
                      id="mc-server-prefix"
                      placeholder="e.g. us21"
                      value={mcSettings.serverPrefix}
                      onChange={(e) =>
                        setMcSettings({ ...mcSettings, serverPrefix: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="mc-api-key">Mailchimp API Key</Label>
                    {mcSettings.hasApiKey && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                        <CheckCircle2 className="size-3" />
                        Encrypted &amp; Saved (••••{mcSettings.apiKeyLast4})
                      </span>
                    )}
                  </div>
                  <div className="relative mt-1.5">
                    <Input
                      id="mc-api-key"
                      type={showMcApiKey ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder={
                        mcSettings.hasApiKey
                          ? "Enter a new key to replace the saved key"
                          : "Paste Mailchimp API key (e.g. xxxxx-us21)"
                      }
                      value={mcApiKeyInput}
                      onChange={(e) => setMcApiKeyInput(e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => setShowMcApiKey(!showMcApiKey)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      aria-label="Toggle API key visibility"
                    >
                      {showMcApiKey ? (
                        <EyeOff className="size-4" />
                      ) : (
                        <Eye className="size-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="border-t border-slate-200 pt-4 space-y-2.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                    Subscription Form Fields &amp; Opt-In
                  </p>
                  <label className="flex items-center gap-2.5 text-sm text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={mcSettings.requireFirstName}
                      onChange={(e) =>
                        setMcSettings({
                          ...mcSettings,
                          requireFirstName: e.target.checked,
                        })
                      }
                      className="size-4 accent-[#375896]"
                    />
                    <span>Require First Name (FNAME) on subscribe form</span>
                  </label>
                  <label className="flex items-center gap-2.5 text-sm text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={mcSettings.requireLastName}
                      onChange={(e) =>
                        setMcSettings({
                          ...mcSettings,
                          requireLastName: e.target.checked,
                        })
                      }
                      className="size-4 accent-[#375896]"
                    />
                    <span>Require Last Name (LNAME) on subscribe form</span>
                  </label>
                  <label className="flex items-center gap-2.5 text-sm text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={mcSettings.doubleOptIn}
                      onChange={(e) =>
                        setMcSettings({ ...mcSettings, doubleOptIn: e.target.checked })
                      }
                      className="size-4 accent-[#375896]"
                    />
                    <span>Use Mailchimp Double Opt-In (sends confirmation email)</span>
                  </label>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 border-t border-slate-200 pt-4">
                <Button
                  onClick={() => handleSaveMailchimp(false)}
                  disabled={isSavingMc}
                  className="bg-[#375896] hover:bg-[#2c477a]"
                >
                  {isSavingMc ? (
                    <Loader2 className="size-4 mr-1.5 animate-spin" />
                  ) : (
                    <Save className="size-4 mr-1.5" />
                  )}
                  Save Mailchimp Settings
                </Button>
                {mcSettings.hasApiKey && (
                  <Button
                    variant="outline"
                    onClick={() => handleSaveMailchimp(true)}
                    disabled={isSavingMc}
                    className="text-rose-600 hover:text-rose-700"
                  >
                    Clear Saved API Key
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
