"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Bell,
  BookOpen,
  Building2,
  ClipboardList,
  Compass,
  HandHeart,
  LayoutDashboard,
  Loader2,
  LogOut,
  Megaphone,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  PlusCircle,
  Search,
  ShieldAlert,
  ShieldCheck,
  UserCircle2,
  X,
} from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { getRbacCapabilities } from "@/lib/rbac";
import { cn } from "@/components/ui/primitives";
import { CivoraMark } from "@/components/civora/CivoraMark";
import { HighlightMarker } from "@/components/ui/tactile-motion";

interface SidebarLinkItem {
  href: string;
  label: string;
  icon: React.ComponentType<{
    className?: string;
    strokeWidth?: number;
    "aria-hidden"?: boolean | "true" | "false";
  }>;
  badgeBg: string;
  external?: boolean;
  count?: number;
}

interface SidebarGroup {
  heading: string;
  items: SidebarLinkItem[];
}

export function DashboardShell({
  title,
  highlight,
  badge,
  subtitle,
  actions,
  children,
}: {
  title: string;
  highlight?: string;
  badge?: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, memberships, unreadNotifications, loading, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");

  useEffect(() => {
    setPendingHref(null);
  }, [pathname]);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((v) => !v);
      } else if (e.key === "Escape") {
        setMobileOpen(false);
        setCmdOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const rbac = useMemo(() => getRbacCapabilities(user, memberships), [user, memberships]);

  const navGroups: SidebarGroup[] = useMemo(
    () => [
      {
        heading: "Utama",
        items: [
          {
            href: "/dashboard",
            label: "Beranda",
            icon: LayoutDashboard,
            badgeBg: "bg-[#FDE047]",
          },
          {
            href: "/dashboard/reports/new",
            label: "Lapor Baru",
            icon: PlusCircle,
            badgeBg: "bg-[#7DD3FC]",
          },
          {
            href: "/dashboard/reports",
            label: rbac.canModerateReports ? "Verifikasi Laporan" : "Laporan Saya",
            icon: ClipboardList,
            badgeBg: "bg-[#FDBA74]",
          },
        ],
      },
      {
        heading: "Kolaborasi",
        items: [
          ...(rbac.effectiveRole !== "authority"
            ? [
                {
                  href: "/dashboard/action-network",
                  label: rbac.canCreateActivity ? "Kelola Action Network" : "Action Network",
                  icon: HandHeart,
                  badgeBg: "bg-[#D6EE30]",
                },
              ]
            : []),
          {
            href: "/dashboard/voice",
            label: rbac.canReviewProposals ? "Evaluasi CIVORA Voice" : "CIVORA Voice",
            icon: Megaphone,
            badgeBg: "bg-[#D8B4FE]",
          },
          ...(rbac.canPublishServices
            ? [
                {
                  href: "/dashboard/services",
                  label: "Kurasi Layanan",
                  icon: BookOpen,
                  badgeBg: "bg-[#7DD3FC]",
                },
              ]
            : []),
          {
            href: "/dashboard/organizations",
            label: rbac.canVerifyOrganizations ? "Verifikasi Organisasi" : "Organisasi",
            icon: Building2,
            badgeBg: "bg-[#86EFAC]",
          },
        ],
      },
      {
        heading: "Akun & Tata Kelola",
        items: [
          {
            href: "/dashboard/notifications",
            label: "Notifikasi",
            icon: Bell,
            badgeBg: "bg-[#FDA4AF]",
            count: unreadNotifications,
          },
          {
            href: "/dashboard/profile",
            label: "Paspor & Profil",
            icon: UserCircle2,
            badgeBg: "bg-[#BAE6FD]",
          },
          ...(rbac.canAccessAdminGovernance
            ? [
                {
                  href: "/dashboard/admin",
                  label: "Panel Admin",
                  icon: ShieldAlert,
                  badgeBg: "bg-[#FDE047]",
                },
              ]
            : []),
          {
            href: "/issues",
            label: "Peta Publik",
            icon: Compass,
            badgeBg: "bg-[#E5E7EB]",
            external: true,
          },
        ],
      },
    ],
    [unreadNotifications, rbac]
  );

  const flatCmdItems = useMemo(() => {
    const base = navGroups.flatMap((g) => g.items);
    const extras: SidebarLinkItem[] = [
      { href: "/community", label: "Portal Komunitas Publik", icon: HandHeart, badgeBg: "bg-[#86EFAC]" },
      { href: "/transparency", label: "Transparansi & Analitik", icon: Compass, badgeBg: "bg-[#D6EE30]" },
      { href: "/services", label: "Direktori Layanan Publik", icon: Building2, badgeBg: "bg-[#BAE6FD]" },
    ];
    const all = [...base, ...extras];
    const q = cmdQuery.trim().toLowerCase();
    if (!q) return all;
    return all.filter((i) => i.label.toLowerCase().includes(q) || i.href.toLowerCase().includes(q));
  }, [navGroups, cmdQuery]);

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F4F6F1] text-sm font-bold text-[#43544C]">
        Memuat ruang kerja CIVORA...
      </div>
    );
  }

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  const roleLabel = rbac.organizationName
    ? `${rbac.roleShort} · ${rbac.organizationName}`
    : rbac.roleLabel;

  const userInitial = (user.full_name || "C").trim().charAt(0).toUpperCase();

  let titlePrefix = title;
  let titleHighlight = highlight || "";
  if (!titleHighlight) {
    const parts = title.trim().split(" ");
    if (parts.length >= 2) {
      titleHighlight = parts.slice(-1).join(" ");
      titlePrefix = parts.slice(0, -1).join(" ");
    }
  }

  const renderSidebarContent = (isCompact: boolean, onNavigate?: () => void) => (
    <div className="flex flex-col h-full">
      {/* Brand + Collapse Toggle Row */}
      <div
        className={cn(
          "pt-5 pb-3.5 flex items-center gap-2",
          isCompact ? "px-3 justify-center flex-col" : "px-4 justify-between"
        )}
      >
        <Link
          href="/"
          onClick={onNavigate}
          className="inline-flex items-center gap-2.5 group min-w-0"
          title="Kembali ke Beranda CIVORA"
        >
          <CivoraMark className="w-8 h-8 shrink-0 transition-transform duration-200 group-hover:-rotate-6" />
          {!isCompact && (
            <span className="font-display font-extrabold text-xl tracking-tight text-[#0A0F0D] truncate">
              CIVORA
            </span>
          )}
        </Link>

        {onNavigate ? (
          <button
            type="button"
            onClick={onNavigate}
            aria-label="Tutup menu"
            className="w-8 h-8 rounded-lg border-[1.5px] border-[#0A0F0D] bg-white text-[#0A0F0D] inline-flex items-center justify-center shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            aria-label={isCompact ? "Perluas sidebar" : "Ciutkan sidebar"}
            title={isCompact ? "Perluas sidebar" : "Ciutkan sidebar"}
            className="w-8 h-8 rounded-lg border-[1.5px] border-transparent hover:border-[#0A0F0D] hover:bg-white text-[#4F6259] hover:text-[#0A0F0D] inline-flex items-center justify-center transition-all shrink-0"
          >
            {isCompact ? (
              <PanelLeftOpen className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
            ) : (
              <PanelLeftClose className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      {/* Quick Search Pill (⌘K) */}
      <div className={cn("pb-4", isCompact ? "px-3" : "px-3.5")}>
        <button
          type="button"
          onClick={() => {
            onNavigate?.();
            setCmdOpen(true);
          }}
          title="Cari cepat (⌘K)"
          className={cn(
            "w-full flex items-center rounded-xl bg-white border-[1.5px] border-[#0A0F0D] shadow-[2px_2px_0px_#0A0F0D] text-xs font-medium text-[#4F6259] hover:bg-[#EEF7E0] hover:-translate-y-0.5 transition-all",
            isCompact ? "justify-center p-2" : "justify-between gap-2 px-3 py-2"
          )}
        >
          <span className="inline-flex items-center gap-2">
            <Search className="w-4 h-4 text-[#0A0F0D]" strokeWidth={2.5} aria-hidden="true" />
            {!isCompact && <span>Cari...</span>}
          </span>
          {!isCompact && (
            <kbd className="font-mono-tech rounded-md bg-[#F4F6F1] border border-[#D2DCD4] px-1.5 py-0.5 text-[10px] font-bold text-[#43544C]">
              ⌘K
            </kbd>
          )}
        </button>
      </div>

      {/* Grouped Navigation with Animated Bold Pastel Tiles (strokeWidth 2.4) */}
      <nav
        aria-label="Navigasi ruang kerja"
        className="flex-1 overflow-y-auto px-3 space-y-5 pb-4 no-scrollbar"
      >
        {navGroups.map((group) => (
          <div key={group.heading} className="space-y-1">
            {!isCompact && (
              <div className="px-2.5 pb-1 text-[11px] font-semibold text-[#64756D]">
                {group.heading}
              </div>
            )}
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              const isSpinning = pendingHref === item.href && !active;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={isCompact ? item.label : undefined}
                  aria-current={active ? "page" : undefined}
                  onClick={() => {
                    if (!active) setPendingHref(item.href);
                    onNavigate?.();
                  }}
                  className={cn(
                    "group flex items-center rounded-xl text-[13px] transition-all duration-150",
                    isCompact ? "justify-center p-1.5" : "justify-between gap-2.5 px-2.5 py-2",
                    active
                      ? "bg-[#112822] text-[#F3F6F2] font-bold shadow-[2px_2px_0px_#0A0F0D]"
                      : "text-[#0A0F0D]/85 font-semibold hover:bg-[#EAF0E7] hover:text-[#0A0F0D]"
                  )}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={cn(
                        "relative w-8 h-8 rounded-[10px] border-[1.75px] border-[#0A0F0D] flex items-center justify-center text-[#0A0F0D] shrink-0 transition-all duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-0.5 group-hover:-rotate-3 group-hover:shadow-[2px_2px_0px_#0A0F0D]",
                        active ? "bg-[#D6EE30] shadow-[1.5px_1.5px_0px_#040D0A]" : item.badgeBg
                      )}
                    >
                      {isSpinning ? (
                        <Loader2
                          className="w-4 h-4 animate-spin"
                          strokeWidth={2.6}
                          aria-hidden="true"
                        />
                      ) : (
                        <Icon className="w-4 h-4" strokeWidth={2.4} aria-hidden="true" />
                      )}
                      {isCompact && typeof item.count === "number" && item.count > 0 && (
                        <span className="absolute -top-1.5 -right-1.5 min-w-4 h-4 px-1 rounded-full bg-[#D6EE30] text-[#0A0F0D] border border-[#0A0F0D] text-[9px] font-extrabold flex items-center justify-center">
                          {item.count}
                        </span>
                      )}
                    </span>
                    {!isCompact && <span className="truncate">{item.label}</span>}
                  </span>

                  {!isCompact &&
                    (typeof item.count === "number" && item.count > 0 ? (
                      <span className="font-mono-tech min-w-5 h-5 px-1.5 rounded-full bg-[#D6EE30] text-[#0A0F0D] border border-[#0A0F0D] text-[10px] font-extrabold inline-flex items-center justify-center tabular-nums">
                        {item.count}
                      </span>
                    ) : item.external ? (
                      <ArrowUpRight className="w-3.5 h-3.5 opacity-60 shrink-0" aria-hidden="true" />
                    ) : null)}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Bottom Pinned User Profile Bar */}
      <div className="p-3 border-t border-[#DCE3DC] bg-[#FAFBF9]">
        <div
          className={cn(
            "flex items-center rounded-xl py-1.5 transition-colors",
            isCompact ? "justify-center flex-col gap-2 px-1" : "justify-between gap-2 px-2 hover:bg-[#EAF0E7]/70"
          )}
        >
          <Link
            href="/dashboard/profile"
            onClick={onNavigate}
            title={user.full_name}
            className={cn(
              "flex items-center gap-2.5 min-w-0",
              !isCompact && "flex-1"
            )}
          >
            <div className="w-9 h-9 rounded-full bg-[#F97316] text-white border-[1.75px] border-[#0A0F0D] shadow-[1.5px_1.5px_0px_#0A0F0D] flex items-center justify-center font-display font-extrabold text-sm shrink-0">
              {userInitial}
            </div>
            {!isCompact && (
              <div className="min-w-0 leading-tight">
                <div className="text-xs font-extrabold text-[#0A0F0D] truncate">
                  {user.full_name}
                </div>
                <div className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-[#EAF0E7] border border-[#0A0F0D]/20 px-2 py-0.5 text-[10px] font-bold text-[#145C43] max-w-full truncate">
                  {roleLabel}
                </div>
              </div>
            )}
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            title="Keluar Sesi"
            aria-label="Keluar Sesi"
            className="w-8 h-8 rounded-lg border border-transparent hover:border-[#0A0F0D] hover:bg-[#FBECEC] text-[#4F6259] hover:text-[#B82D2D] inline-flex items-center justify-center transition-colors shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" strokeWidth={2.4} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F4F6F1]">
      {/* Desktop Persistent Collapsible Left Sidebar */}
      <aside
        className={cn(
          "hidden lg:flex lg:flex-col shrink-0 bg-[#FAFBF9] border-r border-[#DCE3DC] sticky top-0 h-screen z-30 transition-[width] duration-260 ease-[cubic-bezier(0.22,1,0.36,1)]",
          collapsed ? "w-[76px]" : "w-[248px]"
        )}
      >
        {renderSidebarContent(collapsed)}
      </aside>

      {/* Mobile Tactile Bottom Sheet Drawer (Ailene /menu style) */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="lg:hidden fixed inset-0 z-50 bg-[#062119]/60 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 360, damping: 32 }}
              className="lg:hidden fixed inset-x-0 bottom-0 z-50 max-h-[84vh] rounded-t-[1.75rem] bg-[#FAFBF9] border-t-2 border-x-2 border-[#0A0F0D] shadow-2xl overflow-hidden flex flex-col"
            >
              <div className="pt-2.5 pb-1 flex justify-center">
                <span className="w-11 h-1.5 rounded-full bg-[#0A0F0D]/20" aria-hidden="true" />
              </div>
              <div className="flex-1 overflow-y-auto">
                {renderSidebarContent(false, () => setMobileOpen(false))}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Ailene-Style Minimalist Centered Mobile Top Header */}
        <header className="lg:hidden sticky top-0 z-30 bg-[#F4F6F1]/96 backdrop-blur-md border-b border-[#DCE3DC] px-4 h-15 grid grid-cols-3 items-center">
          <div className="flex items-center">
            <Link
              href="/dashboard/notifications"
              aria-label={`Notifikasi${unreadNotifications > 0 ? `, ${unreadNotifications} belum dibaca` : ""}`}
              className="relative w-9 h-9 rounded-full inline-flex items-center justify-center text-[#0A0F0D] hover:bg-[#EAF0E7] transition-colors"
            >
              <Bell className="w-5 h-5" strokeWidth={2.3} aria-hidden="true" />
              {unreadNotifications > 0 && (
                <span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-[#D6EE30] border-[1.5px] border-[#0A0F0D]" />
              )}
            </Link>
          </div>

          <Link href="/" className="inline-flex items-center justify-center gap-2">
            <CivoraMark className="w-7 h-7" />
            <span className="font-display font-extrabold text-lg tracking-tight text-[#0A0F0D]">
              CIVORA
            </span>
          </Link>

          <div className="flex items-center justify-end">
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              aria-label="Cari cepat"
              className="w-9 h-9 rounded-full inline-flex items-center justify-center text-[#0A0F0D] hover:bg-[#EAF0E7] transition-colors"
            >
              <Search className="w-5 h-5" strokeWidth={2.4} aria-hidden="true" />
            </button>
          </div>
        </header>

        <main
          id="main-content"
          className="flex-1 w-full max-w-[1160px] mx-auto px-4 sm:px-7 lg:px-10 pt-5 sm:pt-8 pb-28 lg:pb-12 space-y-6"
        >
          {/* Ailene-Style Clean Workspace Title Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-full bg-[#112822] text-[#D6EE30] border border-[#0A0F0D] px-3 py-0.5 text-[11px] font-extrabold tracking-wide">
                  {badge || rbac.organizationName || "Workspace Aktif"}
                </span>
                <span
                  data-testid="rbac-role-badge"
                  className={cn(
                    "font-mono-tech inline-flex items-center gap-1 rounded-full text-[#0A0F0D] border border-[#0A0F0D] px-2.5 py-0.5 text-[10px] font-extrabold uppercase",
                    rbac.roleBadgeBg
                  )}
                >
                  <ShieldCheck className="w-3 h-3" aria-hidden="true" />
                  RBAC: {rbac.roleLabel}
                </span>
              </div>

              <h1 className="font-display text-3xl sm:text-[2.45rem] font-extrabold tracking-[-0.03em] text-[#0A0F0D] leading-[1.12]">
                {titlePrefix}{" "}
                {titleHighlight ? (
                  <HighlightMarker immediate rotate={-1} delay={0.05}>
                    {titleHighlight}
                  </HighlightMarker>
                ) : null}
              </h1>

              {subtitle && (
                <p className="text-sm text-[#43544C] max-w-2xl leading-relaxed">{subtitle}</p>
              )}
            </div>

            {actions ? (
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>
            ) : null}
          </div>

          {children}
        </main>

        {/* Ailene-Style Floating Mobile Bottom Dock Bar with Raised Lime Center Action */}
        <nav
          aria-label="Navigasi bawah seluler"
          className="lg:hidden fixed bottom-3 inset-x-3 z-40 rounded-[1.35rem] bg-[#FAFBF9] border-2 border-[#0A0F0D] shadow-[0px_4px_0px_#0A0F0D] px-1.5 py-1.5 grid grid-cols-5 items-end"
        >
          {[
            { href: "/dashboard", label: "Beranda", icon: LayoutDashboard },
            rbac.canAccessAdminGovernance
              ? { href: "/dashboard/admin", label: "Admin", icon: ShieldAlert }
              : rbac.canModerateReports
              ? { href: "/dashboard/reports", label: "Verifikasi", icon: ClipboardList }
              : { href: "/dashboard/action-network", label: "Aksi", icon: HandHeart },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = pathname === tab.href;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl text-[10px] font-bold transition-colors",
                  active
                    ? "bg-[#D6EE30] text-[#0A0F0D] font-extrabold"
                    : "text-[#0A0F0D]/80 hover:bg-[#EAF0E7]"
                )}
              >
                <Icon className="w-5 h-5" strokeWidth={2.3} aria-hidden="true" />
                <span>{tab.label}</span>
              </Link>
            );
          })}

          {/* Raised Center Electric-Lime Action Button (Lapor Baru) */}
          <Link
            href="/dashboard/reports/new"
            aria-current={pathname === "/dashboard/reports/new" ? "page" : undefined}
            className="flex flex-col items-center justify-center gap-0.5 -mt-5 pb-1"
          >
            <span className="w-12 h-11 rounded-2xl bg-[#D6EE30] border-2 border-[#0A0F0D] shadow-[3px_3px_0px_#0A0F0D] active:translate-y-0.5 active:shadow-none flex items-center justify-center text-[#0A0F0D] transition-all">
              <PlusCircle className="w-6 h-6" strokeWidth={2.5} aria-hidden="true" />
            </span>
            <span className="text-[10px] font-extrabold text-[#0A0F0D]">Lapor</span>
          </Link>

          <Link
            href="/dashboard/profile"
            aria-current={pathname === "/dashboard/profile" ? "page" : undefined}
            className={cn(
              "flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl text-[10px] font-bold transition-colors",
              pathname === "/dashboard/profile"
                ? "bg-[#D6EE30] text-[#0A0F0D] font-extrabold"
                : "text-[#0A0F0D]/80 hover:bg-[#EAF0E7]"
            )}
          >
            <UserCircle2 className="w-5 h-5" strokeWidth={2.3} aria-hidden="true" />
            <span>Paspor</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-expanded={mobileOpen}
            className="relative flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl text-[10px] font-bold text-[#0A0F0D]/80 hover:bg-[#EAF0E7] transition-colors"
          >
            <span className="relative">
              <Menu className="w-5 h-5" strokeWidth={2.3} aria-hidden="true" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-0.5 -right-1 w-2.5 h-2.5 rounded-full bg-[#D6EE30] border-[1.5px] border-[#0A0F0D]" />
              )}
            </span>
            <span>Menu</span>
          </button>
        </nav>
      </div>

      {/* Working ⌘K Command Palette Modal */}
      <AnimatePresence>
        {cmdOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCmdOpen(false)}
            className="fixed inset-0 z-50 bg-[#062119]/55 backdrop-blur-xs flex items-start justify-center pt-[14vh] px-4"
          >
            <motion.div
              initial={{ opacity: 0, y: -12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.97 }}
              transition={{ duration: 0.16 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-2xl bg-white border-2 border-[#0A0F0D] shadow-[6px_6px_0px_#0A0F0D] overflow-hidden"
            >
              <div className="flex items-center gap-2.5 px-4 py-3 border-b-2 border-[#0A0F0D]/12">
                <Search className="w-4 h-4 text-[#145C43] shrink-0" strokeWidth={2.5} aria-hidden="true" />
                <input
                  type="text"
                  autoFocus
                  value={cmdQuery}
                  onChange={(e) => setCmdQuery(e.target.value)}
                  placeholder="Lompat cepat ke halaman atau fitur CIVORA..."
                  className="w-full bg-transparent text-sm text-[#0A0F0D] placeholder:text-[#64756D] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setCmdOpen(false)}
                  className="font-mono-tech text-[10px] font-bold rounded-md border border-[#D2DCD4] px-1.5 py-0.5 text-[#4F6259]"
                >
                  ESC
                </button>
              </div>
              <div className="max-h-72 overflow-y-auto p-2 space-y-1">
                {flatCmdItems.length === 0 ? (
                  <div className="py-8 text-center text-xs text-[#4F6259]">
                    Tidak ada menu yang cocok dengan &ldquo;{cmdQuery}&rdquo;.
                  </div>
                ) : (
                  flatCmdItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.href}
                        type="button"
                        onClick={() => {
                          setCmdOpen(false);
                          setCmdQuery("");
                          router.push(item.href);
                        }}
                        className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left hover:bg-[#EEF7E0] transition-colors"
                      >
                        <span className="flex items-center gap-2.5">
                          <span
                            className={cn(
                              "w-7 h-7 rounded-lg border-[1.5px] border-[#0A0F0D] flex items-center justify-center text-[#0A0F0D]",
                              item.badgeBg
                            )}
                          >
                            <Icon className="w-3.5 h-3.5" strokeWidth={2.4} aria-hidden="true" />
                          </span>
                          <span className="text-sm font-bold text-[#0A0F0D]">{item.label}</span>
                        </span>
                        <span className="font-mono-tech text-[11px] text-[#4F6259]">
                          {item.href}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
