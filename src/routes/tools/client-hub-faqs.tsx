import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect, useMemo } from "react";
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
  ChevronsUp,
  ChevronsDown,
  GripVertical,
  ArrowUpDown,
  X,
  Loader2,
  ShieldCheck,
  AlertCircle,
  PlayCircle,
  HelpCircle,
  Video,
  FileText,
  FolderEdit,
  Upload,
  Zap,
} from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { verifyAdminPassword } from "@/lib/webinar-redirects";
import { uploadCmsImage } from "@/lib/cms.server";
import {
  getAdminClientHubResources,
  saveClientHubFaq,
  deleteClientHubFaq,
  renameClientHubCategory,
  saveClientHubVideo,
  deleteClientHubVideo,
  saveClientHubResourceSettings,
  type ClientHubFaqItem,
  type ClientHubVideoItem,
  type ClientHubResourceSettings,
} from "@/lib/client-hub-faqs.server";
import { DEFAULT_RESOURCE_SETTINGS } from "@/data/clientHubResourcesData";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/tools/client-hub-faqs")({
  head: () => ({
    meta: [
      { title: "Client Hub Resources CMS | SMG ABA Admin" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: ClientHubResourcesAdminPage,
});

const AUTH_STORAGE_KEY = "smg_tools_admin_pw";

type CmsTab = "faqs" | "categories" | "videos" | "page";

function ClientHubResourcesAdminPage() {
  const [adminPassword, setAdminPassword] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [authError, setAuthError] = useState("");

  const [activeTab, setActiveTab] = useState<CmsTab>("faqs");
  const [faqs, setFaqs] = useState<ClientHubFaqItem[]>([]);
  const [videos, setVideos] = useState<ClientHubVideoItem[]>([]);
  const [settings, setSettings] = useState<ClientHubResourceSettings>(
    DEFAULT_RESOURCE_SETTINGS,
  );
  const [tablesReady, setTablesReady] = useState(true);

  // FAQs tab state
  const [faqCategoryFilter, setFaqCategoryFilter] = useState("All");
  const [editingFaq, setEditingFaq] = useState<ClientHubFaqItem | null>(null);
  const [isSavingFaq, setIsSavingFaq] = useState(false);
  const [isReorderingFaq, setIsReorderingFaq] = useState(false);
  const [isReorderMode, setIsReorderMode] = useState(false);
  const [reorderDraft, setReorderDraft] = useState<ClientHubFaqItem[]>([]);
  const [draggedFaqId, setDraggedFaqId] = useState<string | null>(null);
  const [dragOverFaqId, setDragOverFaqId] = useState<string | null>(null);
  const [isSavingReorder, setIsSavingReorder] = useState(false);

  // Categories tab state
  const [renamingCat, setRenamingCat] = useState<{ oldName: string; newName: string } | null>(null);

  // Videos tab state
  const [editingVideo, setEditingVideo] = useState<ClientHubVideoItem | null>(null);
  const [isSavingVideo, setIsSavingVideo] = useState(false);

  // Page settings state
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [isUploadingGraphic, setIsUploadingGraphic] = useState(false);

  const loadAll = async (pw: string) => {
    const res = await getAdminClientHubResources({ data: { adminPassword: pw } });
    if (!res.authorized) {
      setIsAuthenticated(false);
      setAuthError("Invalid password.");
      return;
    }
    setFaqs(res.faqs);
    setVideos(res.videos);
    setSettings(res.settings);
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
            loadAll(saved);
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
      loadAll(passwordInput);
    } else {
      setAuthError("Incorrect admin password.");
    }
  };

  const categoryStats = useMemo(() => {
    const counts = new Map<string, number>();
    for (const f of faqs) {
      counts.set(f.category, (counts.get(f.category) || 0) + 1);
    }
    return Array.from(counts.entries());
  }, [faqs]);

  const filteredFaqs = useMemo(
    () =>
      faqs.filter(
        (f) => faqCategoryFilter === "All" || f.category === faqCategoryFilter,
      ),
    [faqs, faqCategoryFilter],
  );

  // FAQ handlers
  const handleSaveFaq = async () => {
    if (!editingFaq) return;
    setIsSavingFaq(true);
    try {
      const res = await saveClientHubFaq({
        data: { adminPassword, faq: editingFaq },
      });
      if (res.success) {
        toast.success("FAQ saved.");
        setEditingFaq(null);
        await loadAll(adminPassword);
      } else {
        toast.error(res.error || "Failed to save FAQ.");
      }
    } finally {
      setIsSavingFaq(false);
    }
  };

  const handleToggleFaqEnabled = async (faq: ClientHubFaqItem) => {
    const res = await saveClientHubFaq({
      data: { adminPassword, faq: { ...faq, enabled: !faq.enabled } },
    });
    if (res.success) {
      toast.success(faq.enabled ? "FAQ hidden." : "FAQ enabled.");
      await loadAll(adminPassword);
    }
  };

  const handleToggleQuickAnswer = async (faq: ClientHubFaqItem) => {
    const res = await saveClientHubFaq({
      data: {
        adminPassword,
        faq: { ...faq, is_quick_answer: !faq.is_quick_answer },
      },
    });
    if (res.success) {
      toast.success(
        !faq.is_quick_answer
          ? "Added to Quick Answers."
          : "Removed from Quick Answers.",
      );
      await loadAll(adminPassword);
    }
  };

  const handleMoveFaq = async (faq: ClientHubFaqItem, dir: -1 | 1) => {
    if (isReorderingFaq) return;
    // Operate on the visible (filtered) list so arrows always move the row
    // past the adjacent question shown on screen.
    const visibleIdx = filteredFaqs.findIndex((f) => f.id === faq.id);
    const targetVisibleIdx = visibleIdx + dir;
    if (
      visibleIdx < 0 ||
      targetVisibleIdx < 0 ||
      targetVisibleIdx >= filteredFaqs.length
    ) {
      return;
    }
    const swap = filteredFaqs[targetVisibleIdx];
    if (!swap) return;

    const fullIdx = faqs.findIndex((f) => f.id === faq.id);
    const swapFullIdx = faqs.findIndex((f) => f.id === swap.id);
    if (fullIdx < 0 || swapFullIdx < 0) return;

    setIsReorderingFaq(true);
    try {
      // Swap positions in the full list and assign clean sequential sort_order
      // values for any rows whose sort_order changed (also fixes existing gaps/duplicates).
      const next = [...faqs];
      const movedItem = next[fullIdx]!;
      const swappedItem = next[swapFullIdx]!;
      next[fullIdx] = swappedItem;
      next[swapFullIdx] = movedItem;

      const renumbered = next.map((item, i) => ({
        ...item,
        sort_order: i + 1,
      }));
      const changed = renumbered.filter(
        (item, i) => item.sort_order !== faqs[i]?.sort_order || item.id !== faqs[i]?.id,
      );

      setFaqs(renumbered);
      const results = await Promise.all(
        changed.map((item) =>
          saveClientHubFaq({
            data: { adminPassword, faq: item },
          }),
        ),
      );
      if (results.some((r) => !r.success)) {
        toast.error("Failed to save new FAQ order.");
      }
      await loadAll(adminPassword);
    } finally {
      setIsReorderingFaq(false);
    }
  };

  const hasReorderChanges = useMemo(() => {
    if (!isReorderMode || reorderDraft.length !== filteredFaqs.length) return false;
    return reorderDraft.some((item, i) => item.id !== filteredFaqs[i]?.id);
  }, [isReorderMode, reorderDraft, filteredFaqs]);

  const enterReorderMode = () => {
    setEditingFaq(null);
    setReorderDraft([...filteredFaqs]);
    setDraggedFaqId(null);
    setDragOverFaqId(null);
    setIsReorderMode(true);
  };

  const cancelReorderMode = () => {
    setIsReorderMode(false);
    setReorderDraft([]);
    setDraggedFaqId(null);
    setDragOverFaqId(null);
  };

  const moveDraftItem = (fromIdx: number, toIdx: number) => {
    if (
      fromIdx < 0 ||
      toIdx < 0 ||
      fromIdx >= reorderDraft.length ||
      toIdx >= reorderDraft.length ||
      fromIdx === toIdx
    ) {
      return;
    }
    setReorderDraft((prev) => {
      const next = [...prev];
      const [moved] = next.splice(fromIdx, 1);
      if (!moved) return prev;
      next.splice(toIdx, 0, moved);
      return next;
    });
  };

  const handleSaveReorder = async () => {
    if (!hasReorderChanges) {
      cancelReorderMode();
      return;
    }
    setIsSavingReorder(true);
    try {
      // Place the reordered subset back into the exact slots those FAQs occupied
      // in the full list so other categories stay in place.
      const draftIds = new Set(reorderDraft.map((f) => f.id));
      let draftCursor = 0;
      const merged = faqs.map((item) => {
        if (!draftIds.has(item.id)) return item;
        const replacement = reorderDraft[draftCursor++];
        return replacement || item;
      });

      const renumbered = merged.map((item, i) => ({
        ...item,
        sort_order: i + 1,
      }));
      const changed = renumbered.filter(
        (item, i) => item.sort_order !== faqs[i]?.sort_order || item.id !== faqs[i]?.id,
      );

      setFaqs(renumbered);
      const results = await Promise.all(
        changed.map((item) =>
          saveClientHubFaq({
            data: { adminPassword, faq: item },
          }),
        ),
      );
      if (results.some((r) => !r.success)) {
        toast.error("Some FAQs failed to save. Please try again.");
      } else {
        toast.success("FAQ order saved!");
      }
      await loadAll(adminPassword);
      cancelReorderMode();
    } finally {
      setIsSavingReorder(false);
    }
  };

  const handleDeleteFaq = async (faq: ClientHubFaqItem) => {
    if (!window.confirm(`Delete "${faq.question}"?`)) return;
    const res = await deleteClientHubFaq({
      data: { adminPassword, id: faq.id },
    });
    if (res.success) {
      toast.success("FAQ deleted.");
      await loadAll(adminPassword);
    } else {
      toast.error(res.error || "Failed to delete FAQ.");
    }
  };

  const handleRenameCategory = async () => {
    if (!renamingCat || !renamingCat.newName.trim()) return;
    const res = await renameClientHubCategory({
      data: {
        adminPassword,
        oldName: renamingCat.oldName,
        newName: renamingCat.newName.trim(),
      },
    });
    if (res.success) {
      toast.success("Category renamed.");
      setRenamingCat(null);
      await loadAll(adminPassword);
    } else {
      toast.error(res.error || "Failed to rename category.");
    }
  };

  // Video handlers
  const handleSaveVideo = async () => {
    if (!editingVideo) return;
    setIsSavingVideo(true);
    try {
      const res = await saveClientHubVideo({
        data: { adminPassword, video: editingVideo },
      });
      if (res.success) {
        toast.success("Video tutorial saved.");
        setEditingVideo(null);
        await loadAll(adminPassword);
      } else {
        toast.error(res.error || "Failed to save video.");
      }
    } finally {
      setIsSavingVideo(false);
    }
  };

  const handleToggleVideoEnabled = async (vid: ClientHubVideoItem) => {
    const res = await saveClientHubVideo({
      data: { adminPassword, video: { ...vid, enabled: !vid.enabled } },
    });
    if (res.success) {
      toast.success(vid.enabled ? "Video hidden." : "Video enabled.");
      await loadAll(adminPassword);
    }
  };

  const handleMoveVideo = async (index: number, dir: -1 | 1) => {
    const targetIdx = index + dir;
    if (targetIdx < 0 || targetIdx >= videos.length) return;
    const cur = videos[index];
    const swap = videos[targetIdx];
    if (!cur || !swap) return;
    await Promise.all([
      saveClientHubVideo({
        data: { adminPassword, video: { ...cur, sort_order: targetIdx + 1 } },
      }),
      saveClientHubVideo({
        data: { adminPassword, video: { ...swap, sort_order: index + 1 } },
      }),
    ]);
    await loadAll(adminPassword);
  };

  const handleDeleteVideo = async (vid: ClientHubVideoItem) => {
    if (!window.confirm(`Delete "${vid.title}"?`)) return;
    const res = await deleteClientHubVideo({
      data: { adminPassword, id: vid.id },
    });
    if (res.success) {
      toast.success("Video deleted.");
      await loadAll(adminPassword);
    } else {
      toast.error(res.error || "Failed to delete video.");
    }
  };

  // Page settings & graphic upload
  const handleSaveSettings = async () => {
    setIsSavingSettings(true);
    try {
      const res = await saveClientHubResourceSettings({
        data: { adminPassword, settings },
      });
      if (res.success) {
        toast.success("Page content and graphics saved.");
      } else {
        toast.error(res.error || "Failed to save page settings.");
      }
    } finally {
      setIsSavingSettings(false);
    }
  };

  const handleUploadJourneyGraphic = async (file: File) => {
    setIsUploadingGraphic(true);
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

      const res = await uploadCmsImage({
        data: {
          fileName: file.name,
          contentType: file.type || "image/png",
          base64Data,
          adminPassword,
        },
      });
      if (res.success && res.url) {
        setSettings((prev) => ({ ...prev, journeyImageUrl: res.url }));
        toast.success("Journey graphic uploaded! Click Save Page Content.");
      } else {
        toast.error(res.error || "Failed to upload image.");
      }
    } catch {
      toast.error("Failed to upload image.");
    } finally {
      setIsUploadingGraphic(false);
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
        <main className="flex-1 flex items-center justify-center px-4 py-28">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
            <div className="flex items-center gap-3 text-[#375896]">
              <Lock className="size-6" />
              <h1 className="text-xl font-bold text-slate-900">
                Client Hub Resources CMS
              </h1>
            </div>
            <p className="mt-2 text-sm text-slate-600">
              Sign in with your SMG admin password to manage FAQs, categories, video
              tutorials, and page content.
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
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 pt-28 pb-16">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#375896]">
              <ShieldCheck className="size-4" />
              <span>Client Hub Resource Center CMS</span>
            </div>
            <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900">
              Manage FAQs, Categories, Videos &amp; Page Graphics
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
              in Supabase SQL Editor to persist FAQs, videos, and page settings in
              PostgreSQL.
            </div>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="mt-6 flex flex-wrap gap-2 border-b border-slate-200 pb-4">
          <button
            type="button"
            onClick={() => setActiveTab("faqs")}
            className={cn(
              "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors",
              activeTab === "faqs"
                ? "bg-[#375896] text-white"
                : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100",
            )}
          >
            <HelpCircle className="size-4" />
            FAQs ({faqs.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("categories")}
            className={cn(
              "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors",
              activeTab === "categories"
                ? "bg-[#375896] text-white"
                : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100",
            )}
          >
            <FolderEdit className="size-4" />
            Categories ({categoryStats.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("videos")}
            className={cn(
              "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors",
              activeTab === "videos"
                ? "bg-[#375896] text-white"
                : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100",
            )}
          >
            <Video className="size-4" />
            Video Tutorials ({videos.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("page")}
            className={cn(
              "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors",
              activeTab === "page"
                ? "bg-[#375896] text-white"
                : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100",
            )}
          >
            <FileText className="size-4" />
            Page Content &amp; Graphics
          </button>
        </div>

        {/* TAB 1: FAQs */}
        {activeTab === "faqs" && (
          <div className="mt-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Label htmlFor="faq-cat-filter">Filter by Category:</Label>
                <select
                  id="faq-cat-filter"
                  value={faqCategoryFilter}
                  disabled={isReorderMode}
                  onChange={(e) => setFaqCategoryFilter(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <option value="All">All Categories ({faqs.length})</option>
                  {categoryStats.map(([cat, count]) => (
                    <option key={cat} value={cat}>
                      {cat} ({count})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {!isReorderMode ? (
                  <>
                    <Button
                      variant="outline"
                      onClick={enterReorderMode}
                      disabled={filteredFaqs.length < 2}
                      className="border-[#375896]/40 bg-white text-[#375896] hover:bg-[#375896]/10 hover:text-[#233b6c] hover:border-[#375896]"
                    >
                      <ArrowUpDown className="size-4 mr-1.5" />
                      Reorder FAQs
                    </Button>
                    <Button
                      onClick={() =>
                        setEditingFaq({
                          id: `faq-${Date.now()}`,
                          sort_order: faqs.length + 1,
                          category:
                            faqCategoryFilter !== "All"
                              ? faqCategoryFilter
                              : categoryStats[0]?.[0] || "01 / Getting started & access",
                          question: "",
                          summary: "",
                          video_url: "",
                          duration_label: "",
                          is_quick_answer: false,
                          enabled: true,
                        })
                      }
                      className="bg-[#375896] hover:bg-[#2c477a]"
                    >
                      <Plus className="size-4 mr-1.5" />
                      Add FAQ
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      variant="outline"
                      onClick={cancelReorderMode}
                      disabled={isSavingReorder}
                    >
                      <X className="size-4 mr-1.5" />
                      Cancel
                    </Button>
                    <Button
                      onClick={handleSaveReorder}
                      disabled={isSavingReorder || !hasReorderChanges}
                      className="bg-[#375896] hover:bg-[#2c477a]"
                    >
                      {isSavingReorder ? (
                        <Loader2 className="size-4 mr-1.5 animate-spin" />
                      ) : (
                        <Save className="size-4 mr-1.5" />
                      )}
                      Save Order
                    </Button>
                  </>
                )}
              </div>
            </div>

            {editingFaq && (
              <div className="rounded-xl border border-[#375896] bg-white p-6 shadow-sm space-y-4">
                <h2 className="text-base font-bold text-slate-900">
                  {editingFaq.question ? "Edit FAQ" : "Add New FAQ"}
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label>Category</Label>
                    <Input
                      list="faq-categories-datalist"
                      value={editingFaq.category}
                      onChange={(e) =>
                        setEditingFaq({ ...editingFaq, category: e.target.value })
                      }
                    />
                    <datalist id="faq-categories-datalist">
                      {categoryStats.map(([cat]) => (
                        <option key={cat} value={cat} />
                      ))}
                    </datalist>
                  </div>
                  <div>
                    <Label>Video Duration (optional)</Label>
                    <Input
                      placeholder="e.g. 2 min"
                      value={editingFaq.duration_label}
                      onChange={(e) =>
                        setEditingFaq({
                          ...editingFaq,
                          duration_label: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Label>Question</Label>
                    <Input
                      value={editingFaq.question}
                      onChange={(e) =>
                        setEditingFaq({ ...editingFaq, question: e.target.value })
                      }
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Label>Answer</Label>
                    <textarea
                      rows={3}
                      className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      value={editingFaq.summary}
                      onChange={(e) =>
                        setEditingFaq({ ...editingFaq, summary: e.target.value })
                      }
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Label>Linked Video Tutorial URL (optional — YouTube, Vimeo, Loom, Google Drive, MP4)</Label>
                    <Input
                      placeholder="https://..."
                      value={editingFaq.video_url}
                      onChange={(e) =>
                        setEditingFaq({ ...editingFaq, video_url: e.target.value })
                      }
                    />
                  </div>
                  <label className="sm:col-span-2 flex items-center gap-2.5 text-sm font-medium text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(editingFaq.is_quick_answer)}
                      onChange={(e) =>
                        setEditingFaq({
                          ...editingFaq,
                          is_quick_answer: e.target.checked,
                        })
                      }
                      className="size-4 accent-[#375896]"
                    />
                    <span>Highlight in Quick Answers section</span>
                  </label>
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={handleSaveFaq}
                    disabled={isSavingFaq}
                    className="bg-[#375896] hover:bg-[#2c477a]"
                  >
                    {isSavingFaq ? (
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

            {isReorderMode ? (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#375896]/30 bg-blue-50/70 px-4 py-3 text-xs sm:text-sm text-slate-700">
                  <div>
                    <strong className="text-[#1f3b73]">
                      Reorder Mode ({faqCategoryFilter === "All" ? "All Categories" : faqCategoryFilter}):
                    </strong>{" "}
                    Drag rows by the grip handle, type a position number, or use the quick-move buttons, then click <strong>Save Order</strong>.
                  </div>
                  {hasReorderChanges && (
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                      Unsaved changes
                    </span>
                  )}
                </div>

                <div className="space-y-2">
                  {reorderDraft.map((faq, idx) => {
                    const isDragging = draggedFaqId === faq.id;
                    const isDragOver = dragOverFaqId === faq.id && draggedFaqId !== faq.id;
                    return (
                      <div
                        key={faq.id}
                        draggable={!isSavingReorder}
                        onDragStart={(e) => {
                          setDraggedFaqId(faq.id);
                          e.dataTransfer.effectAllowed = "move";
                          e.dataTransfer.setData("text/plain", String(idx));
                        }}
                        onDragOver={(e) => {
                          e.preventDefault();
                          e.dataTransfer.dropEffect = "move";
                          if (dragOverFaqId !== faq.id) setDragOverFaqId(faq.id);
                        }}
                        onDragLeave={() => {
                          if (dragOverFaqId === faq.id) setDragOverFaqId(null);
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          const fromIdx = reorderDraft.findIndex((f) => f.id === draggedFaqId);
                          if (fromIdx >= 0 && fromIdx !== idx) {
                            moveDraftItem(fromIdx, idx);
                          }
                          setDraggedFaqId(null);
                          setDragOverFaqId(null);
                        }}
                        onDragEnd={() => {
                          setDraggedFaqId(null);
                          setDragOverFaqId(null);
                        }}
                        className={cn(
                          "rounded-xl border bg-white px-3 py-2.5 shadow-2xs flex items-center gap-3 transition-all cursor-grab active:cursor-grabbing",
                          isDragging && "opacity-40 border-dashed border-[#375896]",
                          isDragOver && "border-[#375896] ring-2 ring-[#375896]/20 bg-blue-50/40",
                          !isDragging && !isDragOver && "border-slate-200 hover:border-slate-300",
                        )}
                      >
                        <GripVertical className="size-4 shrink-0 text-slate-400" aria-hidden="true" />

                        <input
                          type="number"
                          min={1}
                          max={reorderDraft.length}
                          aria-label={`Position for ${faq.question}`}
                          title="Enter position number and press Enter"
                          value={idx + 1}
                          disabled={isSavingReorder}
                          onChange={(e) => {
                            const val = parseInt(e.target.value, 10);
                            if (!Number.isNaN(val) && val >= 1 && val <= reorderDraft.length) {
                              moveDraftItem(idx, val - 1);
                            }
                          }}
                          className="w-12 shrink-0 rounded-md border border-slate-300 bg-slate-50 px-1.5 py-1 text-center text-xs font-bold text-slate-800 focus:border-[#375896] focus:bg-white focus:outline-none"
                        />

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-full bg-[#375896]/10 px-2 py-0.5 text-[10px] font-bold text-[#375896]">
                              {faq.category}
                            </span>
                            {faq.is_quick_answer && (
                              <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                                <Zap className="size-2.5" />
                                Quick
                              </span>
                            )}
                            {!faq.enabled && (
                              <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">
                                Hidden
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 truncate text-sm font-semibold text-slate-900">
                            {faq.question}
                          </p>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => moveDraftItem(idx, 0)}
                            disabled={idx === 0 || isSavingReorder}
                            className="rounded p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed"
                            title="Move to top"
                            aria-label="Move to top"
                          >
                            <ChevronsUp className="size-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveDraftItem(idx, idx - 1)}
                            disabled={idx === 0 || isSavingReorder}
                            className="rounded p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed"
                            title="Move up"
                            aria-label="Move up"
                          >
                            <ChevronUp className="size-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveDraftItem(idx, idx + 1)}
                            disabled={idx === reorderDraft.length - 1 || isSavingReorder}
                            className="rounded p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed"
                            title="Move down"
                            aria-label="Move down"
                          >
                            <ChevronDown className="size-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveDraftItem(idx, reorderDraft.length - 1)}
                            disabled={idx === reorderDraft.length - 1 || isSavingReorder}
                            className="rounded p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed"
                            title="Move to bottom"
                            aria-label="Move to bottom"
                          >
                            <ChevronsDown className="size-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
            <div className="space-y-2.5">
              {filteredFaqs.map((faq, idx) => (
                <div
                  key={faq.id}
                  className={cn(
                    "rounded-xl border bg-white p-4 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3",
                    faq.enabled ? "border-slate-200" : "border-slate-200 opacity-60",
                  )}
                >
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="rounded-full bg-[#375896]/10 px-2.5 py-0.5 font-bold text-[#375896]">
                        {faq.category}
                      </span>
                      {faq.is_quick_answer && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 font-bold text-amber-800">
                          <Zap className="size-3" />
                          Quick Answer
                        </span>
                      )}
                      {faq.video_url && (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                          <PlayCircle className="size-3.5" />
                          Video linked
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1.5 text-sm font-bold text-slate-900">
                      {faq.question}
                    </h3>
                    {faq.summary && (
                      <p className="mt-0.5 text-xs text-slate-600 line-clamp-2">
                        {faq.summary}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleMoveFaq(faq, -1)}
                      disabled={idx === 0 || isReorderingFaq}
                      className="rounded p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed"
                      aria-label="Move up"
                      title="Move question up"
                    >
                      <ChevronUp className="size-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMoveFaq(faq, 1)}
                      disabled={idx === filteredFaqs.length - 1 || isReorderingFaq}
                      className="rounded p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed"
                      aria-label="Move down"
                      title="Move question down"
                    >
                      <ChevronDown className="size-4" />
                    </button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleToggleQuickAnswer(faq)}
                    >
                      {faq.is_quick_answer ? "Unpin Quick" : "Pin Quick"}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleToggleFaqEnabled(faq)}
                    >
                      {faq.enabled ? "Hide" : "Show"}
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
                      onClick={() => handleDeleteFaq(faq)}
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
            )}
          </div>
        )}

        {/* TAB 2: CATEGORIES */}
        {activeTab === "categories" && (
          <div className="mt-6 space-y-4 max-w-3xl">
            <p className="text-sm text-slate-600">
              Rename any category below to update all FAQs assigned to it, or create a
              new category directly when adding/editing an FAQ.
            </p>
            {categoryStats.map(([cat, count]) => (
              <div
                key={cat}
                className="rounded-xl border border-slate-200 bg-white p-4 flex flex-wrap items-center justify-between gap-3"
              >
                {renamingCat?.oldName === cat ? (
                  <div className="flex flex-1 items-center gap-2">
                    <Input
                      value={renamingCat.newName}
                      onChange={(e) =>
                        setRenamingCat({ ...renamingCat, newName: e.target.value })
                      }
                    />
                    <Button
                      size="sm"
                      onClick={handleRenameCategory}
                      className="bg-[#375896] hover:bg-[#2c477a]"
                    >
                      Save
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setRenamingCat(null)}
                    >
                      Cancel
                    </Button>
                  </div>
                ) : (
                  <>
                    <div>
                      <p className="font-bold text-slate-900">{cat}</p>
                      <p className="text-xs text-slate-500">{count} questions</p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setRenamingCat({ oldName: cat, newName: cat })}
                    >
                      Rename Category
                    </Button>
                  </>
                )}
              </div>
            ))}
          </div>
        )}

        {/* TAB 3: DEDICATED VIDEO TUTORIALS */}
        {activeTab === "videos" && (
          <div className="mt-6 space-y-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-600">
                Manage the dedicated Video Tutorials library displayed above the FAQs.
              </p>
              <Button
                onClick={() =>
                  setEditingVideo({
                    id: `vid-${Date.now()}`,
                    sort_order: videos.length + 1,
                    title: "",
                    status: "Planned",
                    coverage: "",
                    video_url: "",
                    duration_label: "",
                    enabled: true,
                  })
                }
                className="bg-[#375896] hover:bg-[#2c477a]"
              >
                <Plus className="size-4 mr-1.5" />
                Add Video Tutorial
              </Button>
            </div>

            {editingVideo && (
              <div className="rounded-xl border border-[#375896] bg-white p-6 shadow-sm space-y-4">
                <h2 className="text-base font-bold text-slate-900">
                  {editingVideo.title ? "Edit Video Tutorial" : "Add Video Tutorial"}
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <Label>Video Title</Label>
                    <Input
                      value={editingVideo.title}
                      onChange={(e) =>
                        setEditingVideo({ ...editingVideo, title: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <Label>Duration Label (optional)</Label>
                    <Input
                      placeholder="Leave blank to hide duration"
                      value={editingVideo.duration_label}
                      onChange={(e) =>
                        setEditingVideo({
                          ...editingVideo,
                          duration_label: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div>
                    <Label>Coverage / Subtitle</Label>
                    <Input
                      placeholder="e.g. Invitation and email verification"
                      value={editingVideo.coverage}
                      onChange={(e) =>
                        setEditingVideo({ ...editingVideo, coverage: e.target.value })
                      }
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Label>Video URL (YouTube, Vimeo, Loom, Google Drive, or MP4)</Label>
                    <Input
                      placeholder="https://..."
                      value={editingVideo.video_url}
                      onChange={(e) =>
                        setEditingVideo({ ...editingVideo, video_url: e.target.value })
                      }
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={handleSaveVideo}
                    disabled={isSavingVideo}
                    className="bg-[#375896] hover:bg-[#2c477a]"
                  >
                    {isSavingVideo ? (
                      <Loader2 className="size-4 mr-1.5 animate-spin" />
                    ) : (
                      <Save className="size-4 mr-1.5" />
                    )}
                    Save Video
                  </Button>
                  <Button variant="outline" onClick={() => setEditingVideo(null)}>
                    Cancel
                  </Button>
                </div>
              </div>
            )}

            <div className="space-y-2.5">
              {videos.map((vid, idx) => (
                <div
                  key={vid.id}
                  className={cn(
                    "rounded-xl border bg-white p-4 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3",
                    vid.enabled ? "border-slate-200" : "border-slate-200 opacity-60",
                  )}
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs">
                      {vid.duration_label && (
                        <span className="text-slate-500 font-semibold">
                          {vid.duration_label}
                        </span>
                      )}
                      {vid.video_url ? (
                        <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                          <PlayCircle className="size-3.5" />
                          Video linked
                        </span>
                      ) : (
                        <span className="text-slate-400">No video URL yet</span>
                      )}
                    </div>
                    <h3 className="mt-1 text-sm font-bold text-slate-900">
                      {vid.title}
                    </h3>
                    {vid.coverage && (
                      <p className="text-xs text-slate-600">{vid.coverage}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleMoveVideo(idx, -1)}
                      disabled={idx === 0}
                      className="rounded p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                    >
                      <ChevronUp className="size-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMoveVideo(idx, 1)}
                      disabled={idx === videos.length - 1}
                      className="rounded p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                    >
                      <ChevronDown className="size-4" />
                    </button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleToggleVideoEnabled(vid)}
                    >
                      {vid.enabled ? "Hide" : "Show"}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setEditingVideo({ ...vid })}
                    >
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-rose-600"
                      onClick={() => handleDeleteVideo(vid)}
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: PAGE CONTENT & GRAPHICS */}
        {activeTab === "page" && (
          <div className="mt-6 max-w-4xl space-y-6">
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
              <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                <h2 className="text-lg font-bold text-slate-900">
                  Page Copy &amp; Tax Engagement Journey Graphic
                </h2>
                <Button
                  onClick={handleSaveSettings}
                  disabled={isSavingSettings}
                  className="bg-[#375896] hover:bg-[#2c477a]"
                >
                  {isSavingSettings ? (
                    <Loader2 className="size-4 mr-1.5 animate-spin" />
                  ) : (
                    <Save className="size-4 mr-1.5" />
                  )}
                  Save Page Content
                </Button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label>Hero Eyebrow</Label>
                  <Input
                    value={settings.heroEyebrow}
                    onChange={(e) =>
                      setSettings({ ...settings, heroEyebrow: e.target.value })
                    }
                  />
                </div>
                <div>
                  <Label>Hero Title</Label>
                  <Input
                    value={settings.heroTitle}
                    onChange={(e) =>
                      setSettings({ ...settings, heroTitle: e.target.value })
                    }
                  />
                </div>
                <div className="sm:col-span-2">
                  <Label>Hero Description</Label>
                  <textarea
                    rows={2}
                    className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={settings.heroDescription}
                    onChange={(e) =>
                      setSettings({ ...settings, heroDescription: e.target.value })
                    }
                  />
                </div>

                <div>
                  <Label>Welcome Eyebrow</Label>
                  <Input
                    value={settings.welcomeEyebrow}
                    onChange={(e) =>
                      setSettings({ ...settings, welcomeEyebrow: e.target.value })
                    }
                  />
                </div>
                <div>
                  <Label>Welcome Heading</Label>
                  <Input
                    value={settings.welcomeTitle}
                    onChange={(e) =>
                      setSettings({ ...settings, welcomeTitle: e.target.value })
                    }
                  />
                </div>
                <div className="sm:col-span-2">
                  <Label>Welcome Paragraphs (separate paragraphs with a blank line)</Label>
                  <textarea
                    rows={4}
                    className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={settings.welcomeParagraphs.join("\n\n")}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        welcomeParagraphs: e.target.value
                          .split(/\n\n+/)
                          .filter(Boolean),
                      })
                    }
                  />
                </div>
                <div className="sm:col-span-2">
                  <Label>Welcome Closing Line</Label>
                  <Input
                    value={settings.welcomeClosing}
                    onChange={(e) =>
                      setSettings({ ...settings, welcomeClosing: e.target.value })
                    }
                  />
                </div>
              </div>

              {/* Quick Answers Section */}
              <div className="border-t border-slate-200 pt-5 space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#375896]">
                  Quick Answers Section
                </h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label>Section Title</Label>
                    <Input
                      value={settings.quickAnswersTitle}
                      onChange={(e) =>
                        setSettings({ ...settings, quickAnswersTitle: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <Label>Section Subtitle</Label>
                    <Input
                      value={settings.quickAnswersSubtitle}
                      onChange={(e) =>
                        setSettings({ ...settings, quickAnswersSubtitle: e.target.value })
                      }
                    />
                  </div>
                </div>
              </div>

              {/* Tax Engagement Journey Graphic & Steps */}
              <div className="border-t border-slate-200 pt-5 space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#375896]">
                  Tax Engagement Journey Section &amp; Graphic
                </h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label>Section Title</Label>
                    <Input
                      value={settings.journeyTitle}
                      onChange={(e) =>
                        setSettings({ ...settings, journeyTitle: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <Label>Section Subtitle</Label>
                    <Input
                      value={settings.journeySubtitle}
                      onChange={(e) =>
                        setSettings({ ...settings, journeySubtitle: e.target.value })
                      }
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Label>
                      Journey Graphic Image URL (leave blank to show the numbered step boxes below)
                    </Label>
                    <div className="mt-1 flex flex-col sm:flex-row gap-2">
                      <Input
                        placeholder="https://... or upload graphic"
                        value={settings.journeyImageUrl}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            journeyImageUrl: e.target.value,
                          })
                        }
                      />
                      <label className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                        {isUploadingGraphic ? (
                          <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                          <Upload className="size-3.5" />
                        )}
                        <span>
                          {isUploadingGraphic ? "Uploading..." : "Upload Graphic"}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          disabled={isUploadingGraphic}
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handleUploadJourneyGraphic(f);
                            e.target.value = "";
                          }}
                        />
                      </label>
                    </div>
                  </div>
                </div>

                {/* Editable 9 Journey Steps */}
                <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <Label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                        Journey Step Boxes ({settings.journeySteps.length})
                      </Label>
                      <p className="text-xs text-slate-500">
                        Edit the wording for each numbered box shown when no custom graphic is uploaded.
                      </p>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        setSettings({
                          ...settings,
                          journeySteps: [...settings.journeySteps, "New step"],
                        })
                      }
                    >
                      <Plus className="size-3.5 mr-1" />
                      Add Step
                    </Button>
                  </div>

                  <div className="space-y-2">
                    {settings.journeySteps.map((step, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#375896] text-xs font-bold text-white">
                          {idx + 1}
                        </span>
                        <Input
                          value={step}
                          onChange={(e) => {
                            const next = [...settings.journeySteps];
                            next[idx] = e.target.value;
                            setSettings({ ...settings, journeySteps: next });
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (idx === 0) return;
                            const next = [...settings.journeySteps];
                            [next[idx - 1], next[idx]] = [next[idx]!, next[idx - 1]!];
                            setSettings({ ...settings, journeySteps: next });
                          }}
                          disabled={idx === 0}
                          className="rounded p-1.5 text-slate-500 hover:bg-slate-200 disabled:opacity-30"
                          aria-label="Move step up"
                        >
                          <ChevronUp className="size-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (idx === settings.journeySteps.length - 1) return;
                            const next = [...settings.journeySteps];
                            [next[idx], next[idx + 1]] = [next[idx + 1]!, next[idx]!];
                            setSettings({ ...settings, journeySteps: next });
                          }}
                          disabled={idx === settings.journeySteps.length - 1}
                          className="rounded p-1.5 text-slate-500 hover:bg-slate-200 disabled:opacity-30"
                          aria-label="Move step down"
                        >
                          <ChevronDown className="size-4" />
                        </button>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          className="text-rose-600 px-2"
                          onClick={() =>
                            setSettings({
                              ...settings,
                              journeySteps: settings.journeySteps.filter(
                                (_, i) => i !== idx,
                              ),
                            })
                          }
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Video Tutorials Section Headings */}
              <div className="border-t border-slate-200 pt-5 space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#375896]">
                  Video Tutorials Section Headings
                </h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label>Section Title</Label>
                    <Input
                      value={settings.videosTitle}
                      onChange={(e) =>
                        setSettings({ ...settings, videosTitle: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <Label>Section Subtitle</Label>
                    <Input
                      value={settings.videosSubtitle}
                      onChange={(e) =>
                        setSettings({ ...settings, videosSubtitle: e.target.value })
                      }
                    />
                  </div>
                </div>
              </div>

              {/* FAQs Section Headings */}
              <div className="border-t border-slate-200 pt-5 space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#375896]">
                  FAQs Section Headings
                </h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label>Section Title</Label>
                    <Input
                      value={settings.faqsTitle}
                      onChange={(e) =>
                        setSettings({ ...settings, faqsTitle: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <Label>Section Subtitle</Label>
                    <Input
                      value={settings.faqsSubtitle}
                      onChange={(e) =>
                        setSettings({ ...settings, faqsSubtitle: e.target.value })
                      }
                    />
                  </div>
                </div>
              </div>

              {/* Support Section */}
              <div className="border-t border-slate-200 pt-5 space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#375896]">
                  Contact &amp; Support Section
                </h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label>Support Eyebrow</Label>
                    <Input
                      value={settings.supportEyebrow}
                      onChange={(e) =>
                        setSettings({ ...settings, supportEyebrow: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <Label>Support Title</Label>
                    <Input
                      value={settings.supportTitle}
                      onChange={(e) =>
                        setSettings({ ...settings, supportTitle: e.target.value })
                      }
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Label>Support Description</Label>
                    <Input
                      value={settings.supportDescription}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          supportDescription: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div>
                    <Label>Button Text</Label>
                    <Input
                      value={settings.supportButtonText}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          supportButtonText: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div>
                    <Label>Button Route / URL</Label>
                    <Input
                      value={settings.supportButtonUrl}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          supportButtonUrl: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
