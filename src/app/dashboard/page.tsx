"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Building2,
  ChevronLeft,
  ChevronRight,
  Dices,
  Droplets,
  Flame,
  HandHeart,
  LayoutGrid,
  Leaf,
  Lightbulb,
  MapPin,
  Plus,
  Route,
  Search,
  ShieldAlert,
  Sparkles,
  Trash2,
  Wrench,
} from "lucide-react";
import { DashboardShell } from "@/components/civora/DashboardShell";
import { useAuth } from "@/components/providers/AuthProvider";
import { getRbacCapabilities } from "@/lib/rbac";
import { ActionabilityBadge, Button, EmptyState, StatusBadge } from "@/components/ui/primitives";
import { CountUpValue } from "@/components/ui/motion";
import { HandwrittenNote } from "@/components/ui/tactile-motion";
import { apiFetch } from "@/lib/api";
import { formatDate, URGENCY_LABELS } from "@/lib/format";
import {
  ActionNetworkItem,
  AnalyticsOverview,
  Category,
  Organization,
  Report,
} from "@/lib/types";

const PASTEL_THEMES = [
  { bg: "bg-[#FACC15]", iconBg: "bg-[#FDE047]", icon: Wrench },
  { bg: "bg-[#7DD3FC]", iconBg: "bg-[#7DD3FC]", icon: Droplets },
  { bg: "bg-[#FDBA74]", iconBg: "bg-[#FDBA74]", icon: Lightbulb },
  { bg: "bg-[#D8B4FE]", iconBg: "bg-[#D8B4FE]", icon: Route },
  { bg: "bg-[#86EFAC]", iconBg: "bg-[#86EFAC]", icon: Leaf },
  { bg: "bg-[#FDA4AF]", iconBg: "bg-[#FDA4AF]", icon: Trash2 },
  { bg: "bg-[#FDE68A]", iconBg: "bg-[#FDE68A]", icon: Flame },
];

const STATUS_PILLS = [
  { value: "", label: "Semua" },
  { value: "verified", label: "Terverifikasi" },
  { value: "in_progress", label: "Diproses" },
  { value: "resolved", label: "Selesai" },
];

function urgencyDots(urgency: string): number {
  if (urgency === "critical") return 3;
  if (urgency === "high") return 3;
  if (urgency === "medium") return 2;
  return 1;
}

export default function DashboardOverviewPage() {
  const router = useRouter();
  const { user, memberships } = useAuth();
  const rbac = useMemo(() => getRbacCapabilities(user, memberships), [user, memberships]);

  const [analytics, setAnalytics] = useState<AnalyticsOverview | null>(null);
  const [allReports, setAllReports] = useState<Report[]>([]);
  const [myReports, setMyReports] = useState<Report[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [actionItems, setActionItems] = useState<ActionNetworkItem[]>([]);
  const [pendingOrgs, setPendingOrgs] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [communityOnly, setCommunityOnly] = useState(false);
  const [mineOnly, setMineOnly] = useState(false);
  const [pageIdx, setPageIdx] = useState(0);
  const [pickedReport, setPickedReport] = useState<Report | null>(null);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      apiFetch<AnalyticsOverview>("/api/v1/analytics/overview").then((r) => setAnalytics(r.data)),
      apiFetch<Report[]>("/api/v1/reports?limit=50").then((r) => setAllReports(r.data)),
      apiFetch<Report[]>("/api/v1/reports?mine=true&limit=50").then((r) => setMyReports(r.data)),
      apiFetch<Category[]>("/api/v1/categories?scope=report").then((r) => setCategories(r.data)),
      apiFetch<ActionNetworkItem[]>("/api/v1/action-network").then((r) => setActionItems(r.data)),
    ])
      .catch(() => {})
      .finally(() => setLoading(false));

    if (user?.system_role === "admin") {
      apiFetch<Organization[]>("/api/v1/organizations?verification_status=pending")
        .then((r) => setPendingOrgs(r.data))
        .catch(() => {});
    }
  }, [user]);

  const myReportIds = useMemo(() => new Set(myReports.map((r) => r.id)), [myReports]);

  const categoryCounts = useMemo(() => {
    const map = new Map<string, number>();
    allReports.forEach((r) => {
      map.set(r.category_id, (map.get(r.category_id) || 0) + 1);
    });
    return map;
  }, [allReports]);

  const categoryThemeMap = useMemo(() => {
    const map = new Map<string, (typeof PASTEL_THEMES)[number]>();
    categories.forEach((cat, idx) => {
      map.set(cat.id, PASTEL_THEMES[idx % PASTEL_THEMES.length]);
    });
    return map;
  }, [categories]);

  const filteredReports = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allReports.filter((r) => {
      if (selectedCategory && r.category_id !== selectedCategory) return false;
      if (selectedStatus && r.status !== selectedStatus) return false;
      if (
        communityOnly &&
        r.actionability !== "community_solvable" &&
        r.actionability !== "hybrid"
      ) {
        return false;
      }
      if (mineOnly && !myReportIds.has(r.id)) return false;
      if (q) {
        const hay = `${r.title} ${r.tracking_code} ${r.address_text} ${r.category?.name || ""} ${r.region?.name || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allReports, selectedCategory, selectedStatus, communityOnly, mineOnly, myReportIds, search]);

  useEffect(() => {
    setPageIdx(0);
  }, [search, selectedCategory, selectedStatus, communityOnly, mineOnly]);

  const pageSize = 4;
  const maxPage = Math.max(0, Math.ceil(filteredReports.length / pageSize) - 1);
  const visibleReports = filteredReports.slice(pageIdx * pageSize, pageIdx * pageSize + pageSize);

  const kpis = analytics?.kpis;
  const resolvedCount = kpis?.resolved_reports ?? 0;
  const verifiedCount = kpis?.verified_reports ?? Math.max(1, allReports.length);
  const progressPct = Math.min(100, Math.max(8, kpis?.resolution_rate_percent ?? 0));

  const handlePickRandom = () => {
    const pool = filteredReports.length > 0 ? filteredReports : allReports;
    if (pool.length === 0) {
      router.push("/dashboard/reports/new");
      return;
    }
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    setPickedReport(chosen);
  };

  const activeCategoryObj = categories.find((c) => c.id === selectedCategory);

  const workspaceMeta =
    rbac.effectiveRole === "admin"
      ? {
          title: "Pusat Kendali",
          highlight: "Administrator",
          subtitle:
            "Moderasi laporan warga, verifikasi organisasi mitra, kelola kategori & direktori layanan, serta pantau log audit sistem.",
          primaryHref: "/dashboard/admin",
          primaryLabel: "Panel Tata Kelola Admin",
          secondaryHref: "/dashboard/organizations",
          secondaryLabel: `Verifikasi Organisasi (${pendingOrgs.length})`,
        }
      : rbac.effectiveRole === "authority"
      ? {
          title: "Pusat Tindak Lanjut",
          highlight: "Instansi",
          subtitle:
            "Verifikasi & pilah jalur laporan warga, berikan tanggapan resmi pada usulan Voice, dan kurasi layanan publik Semarang.",
          primaryHref: "/dashboard/reports",
          primaryLabel: "Buka Antrean Verifikasi",
          secondaryHref: "/dashboard/services",
          secondaryLabel: "Kurasi Layanan Publik",
        }
      : rbac.effectiveRole === "community"
      ? {
          title: "Ruang Aksi",
          highlight: "Komunitas",
          subtitle:
            "Adopsi laporan terverifikasi menjadi kegiatan gotong royong berkuota, catat kehadiran relawan, dan unggah bukti Before/After.",
          primaryHref: "/dashboard/action-network",
          primaryLabel: "Kelola Action Network",
          secondaryHref: "/dashboard/reports/new",
          secondaryLabel: "Lapor Isu Baru",
        }
      : {
          title: "Pusat Aksi",
          highlight: "Warga",
          subtitle:
            "Laporan berpeta dan kegiatan kolaborasi warga yang siap kamu tindak lanjuti. Progresmu tersimpan otomatis di akun CIVORA.",
          primaryHref: "/dashboard/reports/new",
          primaryLabel: "Lapor Isu Baru",
          secondaryHref: "/community",
          secondaryLabel: "Daftar Relawan Aksi",
        };

  return (
    <DashboardShell
      badge={rbac.organizationName || "Aksi Riil Semarang"}
      title={workspaceMeta.title}
      highlight={workspaceMeta.highlight}
      subtitle={workspaceMeta.subtitle}
    >
      {/* Active RBAC Access & Role-Tailored Quick Actions Bar */}
      <section
        aria-label="Hak akses peran aktif"
        className="rounded-2xl border-2 border-[#0A0F0D] bg-white shadow-[3px_3px_0px_#0A0F0D] px-4 sm:px-5 py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`font-mono-tech rounded-full border border-[#0A0F0D] px-2.5 py-0.5 text-[11px] font-extrabold text-[#0A0F0D] ${rbac.roleBadgeBg}`}
          >
            HAK AKSES · {rbac.roleShort.toUpperCase()}
          </span>
          {rbac.permissionChips.map((chip) => (
            <span
              key={chip}
              className="rounded-full bg-[#F4F6F1] border border-[#0A0F0D]/20 px-2.5 py-0.5 text-[11px] font-bold text-[#0A0F0D]"
            >
              ✓ {chip}
            </span>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            href={workspaceMeta.primaryHref}
            className="tactile-pill-sm inline-flex items-center gap-1.5 rounded-full bg-[#D6EE30] text-[#0A0F0D] px-3.5 py-1.5 text-xs font-extrabold"
          >
            <span>{workspaceMeta.primaryLabel}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
          <Link
            href={workspaceMeta.secondaryHref}
            className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#0A0F0D] bg-[#F4F6F1] hover:bg-[#EAF0E7] text-[#0A0F0D] px-3.5 py-1.5 text-xs font-bold"
          >
            <span>{workspaceMeta.secondaryLabel}</span>
          </Link>
        </div>
      </section>
      {/* ============================================================
          ROW 1: DARK DOTTED ACTION SPOTLIGHT + STACKED TACTILE KPI CARDS
         ============================================================ */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: Dark Forest Action Spotlight Card (exact Ailene banner rhythm) */}
        <div className="lg:col-span-8 dark-dotted-pattern rounded-[1.5rem] border-2 border-[#0A0F0D] shadow-[4px_4px_0px_#0A0F0D] p-6 sm:p-7 flex flex-col sm:flex-row items-start sm:items-center gap-6 text-[#F3F6F2]">
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-[1.35rem] bg-[#D6EE30] border-2 border-[#0A0F0D] shadow-[4px_4px_0px_#040D0A] -rotate-6 flex items-center justify-center text-[#0A0F0D] shrink-0">
            <Dices className="w-10 h-10 sm:w-11 sm:h-11 stroke-[2]" aria-hidden="true" />
          </div>

          <div className="space-y-3 min-w-0 flex-1">
            <div className="space-y-1">
              <div className="text-xs font-bold text-[#D6EE30]">Bingung Mulai Dari Mana?</div>
              <h2 className="font-display text-xl sm:text-[1.75rem] font-extrabold text-[#F3F6F2] leading-tight">
                Satu klik, kami pilihkan aksi buatmu.
              </h2>
              <p className="text-xs sm:text-sm text-[#B4C7BE] leading-relaxed">
                Diacak dari{" "}
                <strong className="text-[#F3F6F2] tabular-nums">
                  {filteredReports.length || allReports.length} isu aktif
                </strong>{" "}
                yang cocok dengan filtermu. Tanpa pilihan yang salah.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={handlePickRandom}
                className="tactile-btn inline-flex items-center justify-center gap-2 rounded-full bg-[#D6EE30] text-[#0A0F0D] hover:bg-[#C5DE1E] px-5 py-3 sm:py-2.5 text-sm font-extrabold w-full sm:w-auto"
              >
                <span>Pilihkan buatku</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <Link
                href="/dashboard/reports/new"
                className="hidden sm:inline-flex items-center justify-center gap-1.5 rounded-full border-2 border-white/25 bg-white/8 hover:bg-white/15 text-[#F3F6F2] px-4 py-2 text-xs font-bold transition-colors"
              >
                <Plus className="w-3.5 h-3.5 text-[#D6EE30]" aria-hidden="true" />
                Lapor Isu Baru
              </Link>
            </div>
          </div>
        </div>

        {/* Right: 3-Col Side-by-Side Row on Mobile (exact Ailene M01), Stacked 1+2 on Desktop */}
        <div className="lg:col-span-4 grid grid-cols-3 lg:flex lg:flex-col gap-2.5 lg:gap-3">
          <div className="rounded-2xl bg-white border-2 border-[#0A0F0D] shadow-[3px_3px_0px_#0A0F0D] p-3 sm:p-4 flex flex-col justify-between gap-2 lg:flex-1">
            <div className="flex items-center justify-between gap-1">
              <span className="text-[11px] sm:text-xs font-bold text-[#4F6259] truncate">Selesai</span>
              <span className="hidden sm:inline font-mono-tech text-[11px] font-extrabold text-[#145C43] tabular-nums">
                {kpis ? `${kpis.resolution_rate_percent}%` : "..."}
              </span>
            </div>
            <div className="font-display text-2xl sm:text-3xl font-extrabold text-[#0A0F0D] tabular-nums leading-none">
              <CountUpValue value={resolvedCount} />
              <span className="text-xs sm:text-base font-bold text-[#4F6259] ml-0.5">/{verifiedCount}</span>
            </div>
            <div className="h-2 sm:h-2.5 w-full rounded-full border-[1.5px] border-[#0A0F0D] bg-[#F4F6F1] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#D6EE30] border-r border-[#0A0F0D] transition-all duration-700"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <div className="contents lg:grid lg:grid-cols-2 lg:gap-3">
            <div className="rounded-2xl bg-white border-2 border-[#0A0F0D] shadow-[3px_3px_0px_#0A0F0D] p-3 sm:p-3.5 flex flex-col justify-between gap-1">
              <div className="text-[11px] sm:text-xs font-bold text-[#4F6259] truncate">Laporan</div>
              <div className="font-display text-2xl font-extrabold text-[#0A0F0D] tabular-nums leading-none">
                <CountUpValue value={myReports.length} />
              </div>
              <div className="text-[10px] font-semibold text-[#4F6259] lg:hidden">Milik saya</div>
            </div>
            <div className="rounded-2xl bg-white border-2 border-[#0A0F0D] shadow-[3px_3px_0px_#0A0F0D] p-3 sm:p-3.5 flex flex-col justify-between gap-1">
              <div className="text-[11px] sm:text-xs font-bold text-[#4F6259] truncate">Relawan</div>
              <div className="font-display text-2xl font-extrabold text-[#0A0F0D] tabular-nums leading-none">
                <CountUpValue value={kpis?.total_volunteer_hours ?? 0} />
                <span className="text-xs font-bold text-[#4F6259] ml-0.5">j</span>
              </div>
              <div className="text-[10px] font-semibold text-[#4F6259] lg:hidden">Kontribusi</div>
            </div>
          </div>
        </div>
      </section>

      {/* Random Pick Spotlight Banner (Interactive Result of "Pilihkan buatku") */}
      {pickedReport && (
        <div className="rounded-2xl bg-[#EEF7E0] border-2 border-[#0A0F0D] shadow-[3px_3px_0px_#0A0F0D] p-4 sm:px-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-[#D6EE30] border-[1.5px] border-[#0A0F0D] flex items-center justify-center text-[#0A0F0D] shrink-0">
              <Sparkles className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <div className="font-mono-tech text-[11px] font-extrabold text-[#145C43]">
                REKOMENDASI ACAK · {pickedReport.tracking_code}
              </div>
              <div className="font-display font-extrabold text-sm sm:text-base text-[#0A0F0D] truncate">
                {pickedReport.title}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href={`/issues/${pickedReport.id}`}
              className="tactile-pill-sm inline-flex items-center gap-1.5 rounded-full bg-[#112822] text-[#D6EE30] px-4 py-1.5 text-xs font-extrabold"
            >
              Buka Isu Ini
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={() => setPickedReport(null)}
              className="text-xs font-bold text-[#4F6259] hover:text-[#0A0F0D] px-2 py-1"
            >
              Tutup
            </button>
          </div>
        </div>
      )}

      {/* Admin Pending Organizations Alert */}
      {user?.system_role === "admin" && pendingOrgs.length > 0 && (
        <div className="rounded-2xl border-2 border-[#0A0F0D] bg-[#FDF4E4] shadow-[3px_3px_0px_#0A0F0D] p-4 sm:px-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-sm text-[#0A0F0D]">
            <span className="w-9 h-9 rounded-xl bg-[#FDE047] border-[1.5px] border-[#0A0F0D] flex items-center justify-center shrink-0">
              <Building2 className="w-4 h-4 text-[#0A0F0D]" aria-hidden="true" />
            </span>
            <span>
              Ada <strong>{pendingOrgs.length} organisasi</strong> menunggu verifikasi administrator.
            </span>
          </div>
          <Link href="/dashboard/organizations">
            <Button size="sm" variant="secondary">
              Tinjau Sekarang
            </Button>
          </Link>
        </div>
      )}

      {/* ============================================================
          ROW 2: WIDE TACTILE SEARCH BAR + RESULT COUNT
         ============================================================ */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-[#4F6259] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari judul laporan, kecamatan, kode CVR, atau kategori..."
            aria-label="Cari laporan dan aksi"
            className="w-full h-12 pl-11 pr-4 rounded-2xl bg-white border-2 border-[#0A0F0D] shadow-[2px_2px_0px_#0A0F0D] text-sm text-[#0A0F0D] placeholder:text-[#64756D] focus:outline-none focus:ring-2 focus:ring-[#D6EE30]"
          />
        </div>
        <div className="shrink-0 text-right tabular-nums">
          <span className="font-display font-extrabold text-base text-[#0A0F0D]">
            {filteredReports.length}
          </span>{" "}
          <span className="text-xs font-semibold text-[#4F6259]">Hasil</span>
        </div>
      </div>

      {/* ============================================================
          ROW 3: HORIZONTAL SWIPEABLE PASTEL CATEGORY TILES (exact Ailene M02)
         ============================================================ */}
      <div
        role="group"
        aria-label="Filter kategori isu"
        className="flex gap-2.5 overflow-x-auto no-scrollbar pb-3 -mx-4 px-4 sm:mx-0 sm:px-0 lg:grid lg:grid-cols-7 lg:overflow-visible lg:pb-1"
      >
        <button
          type="button"
          onClick={() => setSelectedCategory("")}
          className={`relative w-[112px] shrink-0 lg:w-auto rounded-2xl border-2 border-[#0A0F0D] p-3.5 text-center flex flex-col items-center justify-center gap-2 transition-all ${
            selectedCategory === ""
              ? "bg-[#112822] text-[#F3F6F2] shadow-[3px_3px_0px_#0A0F0D] -translate-y-0.5"
              : "bg-white text-[#0A0F0D] hover:bg-[#EAF0E7] hover:-translate-y-0.5"
          }`}
        >
          <span
            className={`w-10 h-10 rounded-xl border-[1.75px] border-[#0A0F0D] flex items-center justify-center text-[#0A0F0D] ${
              selectedCategory === "" ? "bg-[#D6EE30]" : "bg-[#EEF7E0]"
            }`}
          >
            <LayoutGrid className="w-5 h-5" strokeWidth={2.4} aria-hidden="true" />
          </span>
          <div className="leading-tight">
            <div className="text-xs font-extrabold">Semua</div>
            <div
              className={`text-[11px] mt-0.5 tabular-nums ${
                selectedCategory === "" ? "text-[#B4C7BE]" : "text-[#4F6259]"
              }`}
            >
              {allReports.length} Isu
            </div>
          </div>
          {selectedCategory === "" && (
            <span
              aria-hidden="true"
              className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-3.5 h-3.5 rotate-45 bg-[#112822] border-r-2 border-b-2 border-[#0A0F0D]"
            />
          )}
        </button>

        {categories.slice(0, 6).map((cat, idx) => {
          const theme = PASTEL_THEMES[idx % PASTEL_THEMES.length];
          const Icon = theme.icon;
          const active = selectedCategory === cat.id;
          const count = categoryCounts.get(cat.id) || 0;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(active ? "" : cat.id)}
              className={`relative w-[112px] shrink-0 lg:w-auto rounded-2xl border-2 border-[#0A0F0D] p-3.5 text-center flex flex-col items-center justify-center gap-2 transition-all ${
                active
                  ? "bg-[#112822] text-[#F3F6F2] shadow-[3px_3px_0px_#0A0F0D] -translate-y-0.5"
                  : "bg-white text-[#0A0F0D] hover:bg-[#EAF0E7] hover:-translate-y-0.5"
              }`}
            >
              <span
                className={`w-10 h-10 rounded-xl border-[1.75px] border-[#0A0F0D] flex items-center justify-center text-[#0A0F0D] ${
                  active ? "bg-[#D6EE30]" : theme.iconBg
                }`}
              >
                <Icon className="w-5 h-5" strokeWidth={2.4} aria-hidden="true" />
              </span>
              <div className="leading-tight w-full">
                <div className="text-xs font-extrabold truncate">{cat.name}</div>
                <div
                  className={`text-[11px] mt-0.5 tabular-nums ${
                    active ? "text-[#B4C7BE]" : "text-[#4F6259]"
                  }`}
                >
                  {count} Isu
                </div>
              </div>
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-3.5 h-3.5 rotate-45 bg-[#112822] border-r-2 border-b-2 border-[#0A0F0D]"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* ============================================================
          ROW 4: STATUS PILL RAIL (2x2 on Mobile, Pill on Desktop) + TOGGLES
         ============================================================ */}
      <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3">
        <div
          role="tablist"
          aria-label="Filter status isu"
          className="grid grid-cols-2 sm:inline-flex items-center rounded-2xl sm:rounded-full border-2 border-[#0A0F0D] bg-white p-1.5 sm:p-1 gap-1 shadow-[2px_2px_0px_#0A0F0D]"
        >
          {STATUS_PILLS.map((st) => {
            const active = selectedStatus === st.value;
            return (
              <button
                key={st.label}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedStatus(st.value)}
                className={`rounded-xl sm:rounded-full px-4 py-2 sm:py-1.5 text-xs font-bold transition-colors text-center ${
                  active
                    ? "bg-[#112822] text-[#D6EE30]"
                    : "text-[#43544C] hover:text-[#0A0F0D] hover:bg-[#F4F6F1]"
                }`}
              >
                {st.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Tactile Switch 1: Community Actionable Only */}
          <button
            type="button"
            role="switch"
            aria-checked={communityOnly}
            onClick={() => setCommunityOnly((v) => !v)}
            className="inline-flex items-center gap-2.5 rounded-full border-2 border-[#0A0F0D] bg-white px-3.5 py-1.5 text-xs font-bold text-[#0A0F0D] shadow-[2px_2px_0px_#0A0F0D] hover:bg-[#F4F6F1] transition-colors"
          >
            <span
              className={`w-9 h-5 rounded-full border-[1.5px] border-[#0A0F0D] p-0.5 flex items-center transition-colors ${
                communityOnly ? "bg-[#D6EE30] justify-end" : "bg-[#EAF0E7] justify-start"
              }`}
            >
              <span className="w-3.5 h-3.5 rounded-full bg-[#0A0F0D]" />
            </span>
            <span>Siap Aksi Komunitas</span>
          </button>

          {/* Tactile Switch 2: My Reports Only */}
          <button
            type="button"
            role="switch"
            aria-checked={mineOnly}
            onClick={() => setMineOnly((v) => !v)}
            className="inline-flex items-center gap-2.5 rounded-full border-2 border-[#0A0F0D] bg-white px-3.5 py-1.5 text-xs font-bold text-[#0A0F0D] shadow-[2px_2px_0px_#0A0F0D] hover:bg-[#F4F6F1] transition-colors"
          >
            <span
              className={`w-9 h-5 rounded-full border-[1.5px] border-[#0A0F0D] p-0.5 flex items-center transition-colors ${
                mineOnly ? "bg-[#D6EE30] justify-end" : "bg-[#EAF0E7] justify-start"
              }`}
            >
              <span className="w-3.5 h-3.5 rounded-full bg-[#0A0F0D]" />
            </span>
            <span>Laporan Saya</span>
          </button>
        </div>
      </div>

      {/* ============================================================
          ROW 5: HANDWRITTEN NOTE + DOTTED PASTEL ISSUE CARDS SHELF
         ============================================================ */}
      <section className="space-y-4 pt-2">
        <HandwrittenNote>selesaikan satu isu, sisanya jadi lebih gampang.</HandwrittenNote>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-[#FDE047] border-2 border-[#0A0F0D] shadow-[2px_2px_0px_#0A0F0D] flex items-center justify-center text-[#0A0F0D]">
              <ShieldAlert className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-xl font-extrabold text-[#0A0F0D] leading-tight">
                {activeCategoryObj ? activeCategoryObj.name : "Laporan & Isu Wilayah"}
              </h2>
              <p className="font-mono-tech text-xs text-[#4F6259] tabular-nums">
                {filteredReports.length} Isu ·{" "}
                {filteredReports.filter((r) => r.status === "resolved").length} Selesai
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={pageIdx === 0}
              onClick={() => setPageIdx((p) => Math.max(0, p - 1))}
              aria-label="Halaman sebelumnya"
              className="w-9 h-9 rounded-full border-2 border-[#0A0F0D] bg-white text-[#0A0F0D] hover:bg-[#D6EE30] disabled:opacity-40 inline-flex items-center justify-center transition-colors"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              disabled={pageIdx >= maxPage}
              onClick={() => setPageIdx((p) => Math.min(maxPage, p + 1))}
              aria-label="Halaman berikutnya"
              className="w-9 h-9 rounded-full border-2 border-[#0A0F0D] bg-white text-[#0A0F0D] hover:bg-[#D6EE30] disabled:opacity-40 inline-flex items-center justify-center transition-colors"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <Link
              href="/dashboard/reports"
              className="tactile-pill-sm inline-flex items-center gap-1.5 rounded-full bg-white text-[#0A0F0D] hover:bg-[#D6EE30] px-4 py-1.5 text-xs font-extrabold"
            >
              <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
              Lihat semua {allReports.length}
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((k) => (
              <div
                key={k}
                className="h-64 rounded-[1.35rem] border-2 border-[#0A0F0D]/20 bg-white animate-pulse"
              />
            ))}
          </div>
        ) : visibleReports.length === 0 ? (
          <EmptyState
            icon={<Search className="w-5 h-5" />}
            title="Tidak ada isu yang cocok"
            description="Coba reset kata kunci atau matikan salah satu filter untuk melihat semua laporan aktif."
            action={
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setSearch("");
                  setSelectedCategory("");
                  setSelectedStatus("");
                  setCommunityOnly(false);
                  setMineOnly(false);
                }}
              >
                Reset Semua Filter
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {visibleReports.map((rep, idx) => {
              const theme =
                categoryThemeMap.get(rep.category_id) ||
                PASTEL_THEMES[idx % PASTEL_THEMES.length];
              const CardIcon = theme.icon;
              const dots = urgencyDots(rep.urgency);
              const seqNum = String(pageIdx * pageSize + idx + 1).padStart(2, "0");

              return (
                <Link
                  key={rep.id}
                  href={`/issues/${rep.id}`}
                  className="group rounded-[1.35rem] border-2 border-[#0A0F0D] bg-white shadow-[4px_4px_0px_#0A0F0D] hover:-translate-y-1 hover:shadow-[6px_6px_0px_#0A0F0D] transition-all overflow-hidden flex flex-col"
                >
                  {/* Signature Colorful Dotted Top Band */}
                  <div
                    className={`relative h-32 p-3.5 border-b-2 border-[#0A0F0D] dotted-card-pattern flex flex-col justify-between ${theme.bg}`}
                  >
                    <div className="flex items-center justify-between gap-2 relative z-10">
                      <span className="font-mono-tech rounded-full bg-white border-[1.5px] border-[#0A0F0D] px-2.5 py-0.5 text-[11px] font-extrabold text-[#0A0F0D]">
                        {seqNum}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-white border-[1.5px] border-[#0A0F0D] px-2.5 py-0.5 text-[10px] font-extrabold text-[#0A0F0D]">
                        <span>{URGENCY_LABELS[rep.urgency] || "Sedang"}</span>
                        <span className="inline-flex items-center gap-0.5 ml-0.5" aria-hidden="true">
                          {[1, 2, 3].map((d) => (
                            <span
                              key={d}
                              className={`w-1.5 h-1.5 rounded-full border border-[#0A0F0D] ${
                                d <= dots ? "bg-[#0A0F0D]" : "bg-transparent"
                              }`}
                            />
                          ))}
                        </span>
                      </span>
                    </div>

                    <div className="flex items-end justify-between relative z-10">
                      <span className="font-mono-tech text-[10px] font-extrabold text-[#0A0F0D]/80 bg-white/75 rounded-md px-1.5 py-0.5">
                        {rep.tracking_code}
                      </span>
                      <CardIcon
                        className="w-12 h-12 text-[#0A0F0D]/90 stroke-[2.1] transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-3"
                        aria-hidden="true"
                      />
                    </div>
                  </div>

                  {/* Crisp White Card Body */}
                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div className="space-y-1.5">
                      <h3 className="font-display font-extrabold text-[15px] text-[#0A0F0D] group-hover:text-[#145C43] leading-snug line-clamp-2">
                        {rep.title}
                      </h3>
                      <p className="text-xs text-[#4F6259] flex items-center gap-1 truncate">
                        <MapPin className="w-3 h-3 shrink-0 text-[#145C43]" aria-hidden="true" />
                        <span className="truncate">{rep.region?.name || rep.address_text}</span>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-1.5 pt-2 border-t border-[#D2DCD4]">
                      <StatusBadge status={rep.status} />
                      <span className="font-mono-tech text-[10px] text-[#4F6259] tabular-nums">
                        {formatDate(rep.created_at)}
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* ============================================================
          ROW 6: ACTION NETWORK READY SHELF (Mint Dotted Cards)
         ============================================================ */}
      {actionItems.length > 0 && (
        <section className="space-y-4 pt-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-[#D6EE30] border-2 border-[#0A0F0D] shadow-[2px_2px_0px_#0A0F0D] flex items-center justify-center text-[#0A0F0D]">
                <HandHeart className="w-5 h-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-display text-xl font-extrabold text-[#0A0F0D] leading-tight">
                  Siap Digerakkan di Action Network
                </h2>
                <p className="font-mono-tech text-xs text-[#4F6259] tabular-nums">
                  {actionItems.length} Peluang Aksi Komunitas &amp; Kampus
                </p>
              </div>
            </div>

            <Link
              href="/dashboard/action-network"
              className="tactile-pill-sm inline-flex items-center gap-1.5 rounded-full bg-white text-[#0A0F0D] hover:bg-[#D6EE30] px-4 py-1.5 text-xs font-extrabold"
            >
              Kelola Action Network
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {actionItems.slice(0, 3).map((item, idx) => (
              <Link
                key={item.report.id}
                href={`/issues/${item.report.id}`}
                className="group rounded-[1.35rem] border-2 border-[#0A0F0D] bg-white shadow-[4px_4px_0px_#0A0F0D] hover:-translate-y-1 hover:shadow-[6px_6px_0px_#0A0F0D] transition-all overflow-hidden flex flex-col"
              >
                <div className="h-24 p-3.5 border-b-2 border-[#0A0F0D] dotted-card-pattern bg-[#86EFAC] flex items-start justify-between">
                  <span className="font-mono-tech rounded-full bg-white border-[1.5px] border-[#0A0F0D] px-2.5 py-0.5 text-[11px] font-extrabold text-[#0A0F0D]">
                    A0{idx + 1} · {item.report.tracking_code}
                  </span>
                  <HandHeart className="w-10 h-10 text-[#0A0F0D]/85 stroke-[2]" aria-hidden="true" />
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-1.5">
                    <h3 className="font-display font-extrabold text-sm text-[#0A0F0D] group-hover:text-[#145C43] line-clamp-2">
                      {item.report.title}
                    </h3>
                    <p className="text-xs text-[#4F6259] truncate">
                      {item.report.region?.name || item.report.address_text}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#D2DCD4]">
                    <ActionabilityBadge actionability={item.report.actionability} />
                    <span className="text-xs font-extrabold text-[#0A0F0D] inline-flex items-center gap-1">
                      Buka <ArrowRight className="w-3 h-3" aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </DashboardShell>
  );
}
