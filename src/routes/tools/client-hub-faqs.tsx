import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import {
  Lock,
  Eye,
  EyeOff,
  Plus,
  Save,
  Trash2,
  ExternalLink,
  LayoutDashboard,
  ChevronUp,
  ChevronDown,
  Loader2,
  ShieldCheck,
  AlertCircle,
  PlayCircle,
} from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { verifyAdminPassword } from "@/lib/webinar-redirects";
import {
  getAdminClientHubFaqs,
  saveClientHubFaq,
  deleteClientHubFaq,
  type ClientHubFaqItem,
} from "@/lib/client-hub-faqs.server";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/tools/client-hub-faqs")({
  head: () => ({
    meta: [
      { title: "Client Hub FAQs CMS | SMG ABA Admin" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: ClientHubFaqsAdminPage,
});

const AUTH_STORAGE_KEY = "smg_tools_admin_pw";

function ClientHubFaqsAdminPage() {
  const [adminPassword, setAdminPassword] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [authError, setAuthError] = useState("");

  const [faqs, setFaqs] = useState<ClientHubFaqItem[]>([]);
  const [tablesReady, setTablesReady] = useState(true);
  const [editingFaq, setEditingFaq] = useState<ClientHubFaqItem | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const loadFaqs = async (pw: string) => {
    const res = await getAdminClientHubFaqs({ data: { adminPassword: pw } });
    if (!res.authorized) {
      setIsAuthenticated(false);
      setAuthError("Invalid password.");
      return;
    }
    setFaqs(res.faqs);
    setTablesReady(res.tablesReady);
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
            loadFaqs(saved);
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
      loadFaqs(passwordInput);
    } else {
      setAuthError("Incorrect admin password.");
    }
  };

  const handleSave = async () => {
    if (!editingFaq) return;
    setIsSaving(true);
    try {
      const res = await saveClientHubFaq({
        data: { adminPassword, faq: editingFaq },
      });
      if (res.success) {
        toast.success("FAQ saved.");
        setEditingFaq(null);
        await loadFaqs(adminPassword);
      } else {
        toast.error(res.error || "Failed to save FAQ.");
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleEnabled = async (faq: ClientHubFaqItem) => {
    const res = await saveClientHubFaq({
      data: { adminPassword, faq: { ...faq, enabled: !faq.enabled } },
    });
    if (res.success) {
      toast.success(faq.enabled ? "FAQ hidden." : "FAQ enabled.");
      await loadFaqs(adminPassword);
    }
  };

  const handleMove = async (index: number, dir: -1 | 1) => {
    const targetIdx = index + dir;
    if (targetIdx < 0 || targetIdx >= faqs.length) return;
    const current = faqs[index];
    const swap = faqs[targetIdx];
    if (!current || !swap) return;

    await Promise.all([
      saveClientHubFaq({
        data: {
          adminPassword,
          faq: { ...current, sort_order: targetIdx + 1 },
        },
      }),
      saveClientHubFaq({
        data: {
          adminPassword,
          faq: { ...swap, sort_order: index + 1 },
        },
      }),
    ]);
    await loadFaqs(adminPassword);
  };

  const handleDelete = async (faq: ClientHubFaqItem) => {
    if (!window.confirm(`Delete "${faq.question}"?`)) return;
    const res = await deleteClientHubFaq({
      data: { adminPassword, id: faq.id },
    });
    if (res.success) {
      toast.success("FAQ deleted.");
      await loadFaqs(adminPassword);
    } else {
      toast.error(res.error || "Failed to delete FAQ.");
    }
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
        <main className="flex-1 flex items-center justify-center px-4 py-24">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
            <div className="flex items-center gap-3 text-[#375896]">
              <Lock className="size-6" />
              <h1 className="text-xl font-bold text-slate-900">
                Client Hub FAQs CMS
              </h1>
            </div>
            <p className="mt-2 text-sm text-slate-600">
              Sign in with your SMG admin password to add, edit, or reorder Client Hub
              FAQ questions and video tutorial links.
            </p>
            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <Label htmlFor="faq-admin-pw">Admin Password</Label>
                <div className="relative mt-1.5">
                  <Input
                    id="faq-admin-pw"
                    type={showPassword ? "text" : "password"}
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </div>
              {authError && <p className="text-xs text-rose-600">{authError}</p>}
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
      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 pt-28 pb-16">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#375896]">
              <ShieldCheck className="size-4" />
              <span>Client Hub Portal CMS</span>
            </div>
            <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900">
              Client Hub FAQs &amp; Video Tutorials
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
            <a
              href="/client-hub-faqs"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#375896] bg-white px-3.5 py-2 text-xs font-semibold text-[#375896] hover:bg-blue-50"
            >
              View Live Page
              <ExternalLink className="size-3.5" />
            </a>
            <Button
              onClick={() =>
                setEditingFaq({
                  id: `faq-${Date.now()}`,
                  sort_order: faqs.length + 1,
                  category: "Getting Started",
                  question: "",
                  summary: "",
                  video_url: "",
                  duration_label: "",
                  enabled: true,
                })
              }
              className="bg-[#375896] hover:bg-[#2c477a]"
            >
              <Plus className="size-4 mr-1.5" />
              Add FAQ
            </Button>
          </div>
        </div>

        {!tablesReady && (
          <div className="mt-4 flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs sm:text-sm text-amber-900">
            <AlertCircle className="size-5 shrink-0 text-amber-600" />
            <div>
              <strong>Local Fallback Active:</strong> Run{" "}
              <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-xs">
                supabase/migrations/create_client_hub_faqs_table.sql
              </code>{" "}
              in Supabase SQL Editor to persist FAQs in PostgreSQL.
            </div>
          </div>
        )}

        {editingFaq && (
          <div className="mt-6 rounded-xl border border-[#375896] bg-white p-6 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-slate-900">
              {editingFaq.question ? "Edit FAQ" : "Add New FAQ"}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label>Category</Label>
                <Input
                  placeholder="e.g. Getting Started, Documents & Files"
                  value={editingFaq.category}
                  onChange={(e) =>
                    setEditingFaq({ ...editingFaq, category: e.target.value })
                  }
                />
              </div>
              <div>
                <Label>Video Duration (optional)</Label>
                <Input
                  placeholder="e.g. 2 min"
                  value={editingFaq.duration_label}
                  onChange={(e) =>
                    setEditingFaq({ ...editingFaq, duration_label: e.target.value })
                  }
                />
              </div>
              <div className="sm:col-span-2">
                <Label>Question</Label>
                <Input
                  placeholder="e.g. How do I upload tax documents to the Client Hub?"
                  value={editingFaq.question}
                  onChange={(e) =>
                    setEditingFaq({ ...editingFaq, question: e.target.value })
                  }
                />
              </div>
              <div className="sm:col-span-2">
                <Label>Video Tutorial URL (YouTube, Vimeo, Loom, or MP4)</Label>
                <Input
                  placeholder="https://www.youtube.com/watch?v=... or https://www.loom.com/share/..."
                  value={editingFaq.video_url}
                  onChange={(e) =>
                    setEditingFaq({ ...editingFaq, video_url: e.target.value })
                  }
                />
              </div>
              <div className="sm:col-span-2">
                <Label>Short Text Summary (optional)</Label>
                <textarea
                  rows={3}
                  className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  placeholder="Brief written steps shown above the video..."
                  value={editingFaq.summary}
                  onChange={(e) =>
                    setEditingFaq({ ...editingFaq, summary: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={handleSave}
                disabled={isSaving}
                className="bg-[#375896] hover:bg-[#2c477a]"
              >
                {isSaving ? (
                  <Loader2 className="size-4 mr-1.5 animate-spin" />
                ) : (
                  <Save className="size-4 mr-1.5" />
                )}
                Save FAQ
              </Button>
              <Button variant="outline" onClick={() => setEditingFaq(null)}>
                Cancel
              </Button>
            </div>
          </div>
        )}

        <div className="mt-6 space-y-3">
          {faqs.map((faq, idx) => (
            <div
              key={faq.id}
              className={cn(
                "rounded-xl border bg-white p-5 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4",
                faq.enabled ? "border-slate-200" : "border-slate-200 opacity-60",
              )}
            >
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-full bg-[#375896]/10 px-2.5 py-0.5 font-bold text-[#375896]">
                    {faq.category}
                  </span>
                  {faq.video_url ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                      <PlayCircle className="size-3.5" />
                      Video linked
                    </span>
                  ) : (
                    <span className="text-slate-400">No video yet</span>
                  )}
                </div>
                <h3 className="mt-1.5 font-bold text-slate-900">{faq.question}</h3>
                {faq.summary && (
                  <p className="mt-1 text-xs text-slate-600 line-clamp-2">
                    {faq.summary}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleMove(idx, -1)}
                  disabled={idx === 0}
                  className="rounded p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                  aria-label="Move up"
                >
                  <ChevronUp className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleMove(idx, 1)}
                  disabled={idx === faqs.length - 1}
                  className="rounded p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                  aria-label="Move down"
                >
                  <ChevronDown className="size-4" />
                </button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleToggleEnabled(faq)}
                >
                  {faq.enabled ? "Disable" : "Enable"}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setEditingFaq({ ...faq })}
                >
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-rose-600"
                  onClick={() => handleDelete(faq)}
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
