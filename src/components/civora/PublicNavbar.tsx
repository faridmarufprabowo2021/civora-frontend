"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Bell, LayoutDashboard, Menu, X } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { cn } from "@/components/ui/primitives";
import { CivoraMark } from "@/components/civora/CivoraMark";

const NAV_ITEMS = [
  { href: "/issues", label: "Laporan" },
  { href: "/community", label: "Action Network" },
  { href: "/voice", label: "CIVORA Voice" },
  { href: "/services", label: "Layanan" },
  { href: "/transparency", label: "Transparansi" },
  { href: "/about", label: "Tentang" },
];

export function PublicNavbar({ heroDark = false }: { heroDark?: boolean }) {
  const pathname = usePathname();
  const { user, unreadNotifications } = useAuth();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 48);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const overDark = heroDark && !scrolled && !open;

  return (
    <header
      className={cn(
        "sticky top-0 z-40 transition-colors duration-250",
        overDark
          ? "bg-[#112822]/92 backdrop-blur-md border-b border-white/10"
          : "bg-[#F4F6F1]/96 backdrop-blur-md border-b-2 border-[#0A0F0D]/12"
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[68px] flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 shrink-0 min-h-11 group">
          <CivoraMark
            dark={overDark}
            className="w-9 h-9 transition-transform duration-200 group-hover:-rotate-3"
          />
          <div className="leading-none">
            <span
              className={cn(
                "font-display font-extrabold text-[1.05rem] tracking-tight block transition-colors",
                overDark ? "text-[#F3F6F2]" : "text-[#0A0F0D]"
              )}
            >
              CIVORA
            </span>
            <span
              className={cn(
                "text-[11px] font-medium block mt-0.5 transition-colors",
                overDark ? "text-[#B4C7BE]" : "text-[#4F6259]"
              )}
            >
              Connected Civic Ecosystem
            </span>
          </div>
        </Link>

        <nav aria-label="Utama" className="hidden lg:flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "px-3.5 py-2 rounded-full text-sm whitespace-nowrap transition-all",
                  overDark
                    ? active
                      ? "bg-[#D6EE30] text-[#0A0F0D] font-bold border-2 border-[#0A0F0D]"
                      : "text-[#F3F6F2]/88 font-medium hover:text-[#D6EE30] hover:bg-white/8"
                    : active
                    ? "bg-[#D6EE30] text-[#0A0F0D] font-bold border-2 border-[#0A0F0D] shadow-[2px_2px_0px_#0A0F0D]"
                    : "text-[#43544C] font-medium hover:text-[#0A0F0D] hover:bg-[#EAF0E7]"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden lg:flex items-center gap-2.5 shrink-0">
          {user ? (
            <>
              <Link
                href="/dashboard/notifications"
                className={cn(
                  "relative min-w-10 min-h-10 rounded-full inline-flex items-center justify-center border-2 transition-colors",
                  overDark
                    ? "border-white/20 bg-white/8 text-[#F3F6F2] hover:bg-white/15"
                    : "border-[#0A0F0D] bg-white text-[#0A0F0D] hover:bg-[#EAF0E7]"
                )}
                aria-label={`Notifikasi${unreadNotifications > 0 ? `, ${unreadNotifications} belum dibaca` : ""}`}
              >
                <Bell className="w-4 h-4" aria-hidden="true" />
                {unreadNotifications > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-[#B82D2D] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadNotifications}
                  </span>
                )}
              </Link>
              <Link
                href="/dashboard"
                className="tactile-btn inline-flex items-center gap-2 rounded-full px-4 min-h-10 text-xs sm:text-sm font-bold bg-[#D6EE30] text-[#0A0F0D] hover:bg-[#C5DE1E]"
              >
                <LayoutDashboard className="w-4 h-4" aria-hidden="true" />
                Ruang Kerja
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className={cn(
                  "px-3.5 min-h-10 inline-flex items-center rounded-full text-sm font-semibold transition-colors",
                  overDark
                    ? "text-[#F3F6F2] hover:text-[#D6EE30]"
                    : "text-[#0A0F0D] hover:bg-[#EAF0E7]"
                )}
              >
                Masuk
              </Link>
              <Link
                href="/dashboard/reports/new"
                className={cn(
                  "tactile-btn group inline-flex items-center gap-2 rounded-full px-4.5 min-h-10 text-xs sm:text-sm font-bold",
                  overDark
                    ? "bg-[#D6EE30] text-[#0A0F0D] hover:bg-[#C5DE1E]"
                    : "bg-[#112822] text-[#F3F6F2] hover:bg-[#193830]"
                )}
              >
                <span>Laporkan Isu</span>
                <ArrowRight
                  className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="mobile-nav-menu"
          className={cn(
            "lg:hidden tactile-pill-sm inline-flex items-center gap-2 px-3.5 min-h-10 rounded-full text-sm font-bold",
            overDark
              ? "bg-[#D6EE30] text-[#0A0F0D]"
              : "bg-white text-[#0A0F0D]"
          )}
        >
          {open ? (
            <X className="w-4 h-4" aria-hidden="true" />
          ) : (
            <Menu className="w-4 h-4" aria-hidden="true" />
          )}
          <span>Menu</span>
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-nav-menu"
            aria-label="Navigasi seluler"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="lg:hidden overflow-hidden border-t-2 border-[#0A0F0D] bg-[#112822] text-[#F3F6F2]"
          >
            <div className="px-5 py-6 space-y-2">
              {NAV_ITEMS.map((item, idx) => {
                const active = pathname === item.href || pathname.startsWith(item.href + "/");
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-center justify-between px-4 min-h-12 rounded-2xl text-base font-bold transition-colors border-2",
                      active
                        ? "bg-[#D6EE30] text-[#0A0F0D] border-[#0A0F0D]"
                        : "border-transparent text-[#F3F6F2] hover:bg-white/10"
                    )}
                  >
                    <span>{item.label}</span>
                    <span
                      className={cn(
                        "font-mono-tech text-xs font-bold",
                        active ? "text-[#0A0F0D]" : "text-[#D6EE30]"
                      )}
                    >
                      0{idx + 1}
                    </span>
                  </Link>
                );
              })}

              <div className="pt-4 mt-2 border-t border-white/15 flex flex-col gap-2.5">
                {user ? (
                  <Link
                    href="/dashboard"
                    onClick={() => setOpen(false)}
                    className="tactile-btn inline-flex items-center justify-center min-h-12 px-5 rounded-full bg-[#D6EE30] text-[#0A0F0D] font-bold text-sm"
                  >
                    Buka Ruang Kerja ({user.full_name})
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/login"
                      onClick={() => setOpen(false)}
                      className="inline-flex items-center justify-center min-h-12 px-5 rounded-full border-2 border-white/25 text-[#F3F6F2] font-bold text-sm hover:bg-white/10"
                    >
                      Masuk / Akun Demo 1-Klik
                    </Link>
                    <Link
                      href="/dashboard/reports/new"
                      onClick={() => setOpen(false)}
                      className="tactile-btn inline-flex items-center justify-center gap-2 min-h-12 px-5 rounded-full bg-[#D6EE30] text-[#0A0F0D] font-bold text-sm"
                    >
                      Laporkan Isu Sekarang
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
