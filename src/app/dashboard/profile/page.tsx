"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Crown,
  HandHeart,
  Lock,
  Megaphone,
  Save,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";
import { DashboardShell } from "@/components/civora/DashboardShell";
import { Button } from "@/components/ui/primitives";
import { CountUpValue } from "@/components/ui/motion";
import {
  CircularProgressBadge,
  HandwrittenNote,
  TactileIconTile,
} from "@/components/ui/tactile-motion";
import { apiFetch } from "@/lib/api";
import { formatDateTime, ORG_TYPE_LABELS } from "@/lib/format";
import { Activity, ActivityRegistration, User } from "@/lib/types";
import { useAuth } from "@/components/providers/AuthProvider";

interface ContributionSummary {
  user: User;
  reports_count: number;
  resolved_reports_count: number;
  proposals_count: number;
  attended_count: number;
  activities_joined: {
    registration: ActivityRegistration;
    activity: Activity;
  }[];
}

export default function ProfilePage() {
  const { memberships, refreshSession } = useAuth();
  const [summary, setSummary] = useState<ContributionSummary | null>(null);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("");
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [stampFilter, setStampFilter] = useState<"all" | "unlocked" | "locked">("all");

  const loadSummary = useCallback(async () => {
    const res = await apiFetch<ContributionSummary>("/api/v1/users/me/summary");
    setSummary(res.data);
    setFullName(res.data.user.full_name);
    setPhone(res.data.user.phone || "");
    setBio(res.data.user.bio || "");
  }, []);

  useEffect(() => {
    loadSummary().catch(() => {});
  }, [loadSummary]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    try {
      await apiFetch("/api/v1/users/me", {
        method: "PATCH",
        body: JSON.stringify({ full_name: fullName, phone, bio }),
      });
      await refreshSession();
      await loadSummary();
      setSavedMsg("Profil berhasil diperbarui.");
    } finally {
      setSaving(false);
    }
  };

  const stamps = useMemo(() => {
    const reports = summary?.reports_count ?? 0;
    const resolved = summary?.resolved_reports_count ?? 0;
    const proposals = summary?.proposals_count ?? 0;
    const attended = summary?.attended_count ?? 0;

    return [
      {
        id: "first-report",
        title: "Pelapor Pertama",
        desc: "Kirim minimal 1 laporan berpeta di CIVORA Report.",
        unlocked: reports >= 1,
        icon: ClipboardList,
        color: "bg-[#FDE047]",
      },
      {
        id: "problem-solver",
        title: "Penuntas Isu",
        desc: "Minimal 1 laporan yang kamu ajukan selesai terverifikasi.",
        unlocked: resolved >= 1,
        icon: Wrench,
        color: "bg-[#86EFAC]",
      },
      {
        id: "civic-voice",
        title: "Suara Warga",
        desc: "Ajukan minimal 1 usulan pembangunan di CIVORA Voice.",
        unlocked: proposals >= 1,
        icon: Megaphone,
        color: "bg-[#D8B4FE]",
      },
      {
        id: "active-volunteer",
        title: "Relawan Lapangan",
        desc: "Hadir terkonfirmasi dalam minimal 1 aksi komunitas.",
        unlocked: attended >= 1,
        icon: HandHeart,
        color: "bg-[#7DD3FC]",
      },
      {
        id: "civic-champion",
        title: "Warga Teladan",
        desc: "Aktif berkontribusi dengan 3+ laporan untuk lingkungan.",
        unlocked: reports >= 3,
        icon: Crown,
        color: "bg-[#D6EE30]",
      },
    ];
  }, [summary]);

  const unlockedCount = stamps.filter((s) => s.unlocked).length;
  const lockedCount = stamps.length - unlockedCount;
  const visibleStamps = stamps.filter((s) => {
    if (stampFilter === "unlocked") return s.unlocked;
    if (stampFilter === "locked") return !s.unlocked;
    return true;
  });

  const nextMilestone = stamps.find((s) => !s.unlocked);

  return (
    <DashboardShell
      badge="Paspor Kontribusi"
      title="Pencapaian & Profil"
      highlight="Kamu"
      subtitle="Rekam jejak kontribusi sipil, stempel aksi yang sudah terbuka, dan pengaturan identitas akun CIVORA."
    >
      {/* ============================================================
          ROW 1: SPLIT DOTTED ELECTRIC-LIME PASSPORT CARD (Ailene /achievements DNA)
         ============================================================ */}
      <section className="rounded-[1.5rem] border-2 border-[#0A0F0D] shadow-[5px_5px_0px_#0A0F0D] bg-white overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Dotted Electric-Lime Progress Stage */}
        <div className="lg:col-span-4 bg-[#D6EE30] dotted-card-pattern border-b-2 lg:border-b-0 lg:border-r-2 border-[#0A0F0D] p-7 flex flex-col items-center justify-center relative min-h-[220px]">
          <span className="absolute top-4 left-4 -rotate-3 rounded-full bg-white border-2 border-[#0A0F0D] shadow-[2px_2px_0px_#0A0F0D] px-3 py-0.5 text-[11px] font-extrabold text-[#0A0F0D]">
            Koleksi Stempel
          </span>
          <CircularProgressBadge
            current={unlockedCount}
            total={stamps.length}
            label="Terbuka"
          />
        </div>

        {/* Right Crisp White Summary + Dashed Callout */}
        <div className="lg:col-span-8 p-6 sm:p-7 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-bold text-[#145C43]">Paspor Kontribusi Sipil</div>
                <h2 className="font-display text-2xl font-extrabold text-[#0A0F0D]">
                  {unlockedCount === stamps.length
                    ? "Semua stempel warga telah terbuka!"
                    : unlockedCount > 0
                    ? `${unlockedCount} dari ${stamps.length} stempel sudah kamu koleksi`
                    : "Mulai kumpulkan stempel aksi pertamamu"}
                </h2>
              </div>
              <span className="font-mono-tech rounded-full bg-[#112822] text-[#D6EE30] border border-[#0A0F0D] px-3 py-1 text-[11px] font-bold">
                Terverifikasi Sistem
              </span>
            </div>

            {/* Crisp 4-KPI Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
              {[
                { label: "Laporan", val: summary?.reports_count ?? 0, bg: "bg-[#FEF9C3]" },
                { label: "Tuntas", val: summary?.resolved_reports_count ?? 0, bg: "bg-[#DCFCE7]" },
                { label: "Usulan Voice", val: summary?.proposals_count ?? 0, bg: "bg-[#F3E8FF]" },
                { label: "Hadir Aksi", val: summary?.attended_count ?? 0, bg: "bg-[#E0F2FE]" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className={`rounded-xl border-[1.5px] border-[#0A0F0D] p-3 ${stat.bg}`}
                >
                  <div className="font-display text-2xl font-extrabold text-[#0A0F0D] leading-none">
                    <CountUpValue value={stat.val} />
                  </div>
                  <div className="text-[11px] font-bold text-[#43544C] mt-1">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Dashed Next-Action Box */}
          <div className="rounded-2xl border-2 border-dashed border-[#0A0F0D]/25 bg-[#F4F6F1] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="text-xs font-extrabold text-[#145C43]">
                {nextMilestone ? `Target berikutnya · ${nextMilestone.title}` : "Kontribusi Aktif"}
              </div>
              <p className="text-xs sm:text-sm text-[#43544C]">
                {nextMilestone
                  ? nextMilestone.desc
                  : "Terus kawal laporan dan bantu aksi komunitas di Kota Semarang."}
              </p>
            </div>
            <Link
              href="/dashboard/reports/new"
              className="tactile-btn shrink-0 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#D6EE30] text-[#0A0F0D] hover:bg-[#C5DE1E] px-4 py-2 text-xs font-extrabold whitespace-nowrap"
            >
              <span>Kerjakan sekarang</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* ============================================================
          ROW 2: STAMP FILTER PILLS + PASSPORT STAMP ROW
         ============================================================ */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Filter stempel paspor"
            className="inline-flex items-center rounded-full border-2 border-[#0A0F0D] bg-white p-1 gap-1 shadow-[2px_2px_0px_#0A0F0D]"
          >
            {[
              { id: "all", label: `Semua ${stamps.length}` },
              { id: "unlocked", label: `Terbuka ${unlockedCount}` },
              { id: "locked", label: `Terkunci ${lockedCount}` },
            ].map((tab) => {
              const active = stampFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStampFilter(tab.id as "all" | "unlocked" | "locked")}
                  className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
                    active
                      ? "bg-[#112822] text-[#D6EE30]"
                      : "text-[#43544C] hover:text-[#0A0F0D]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <HandwrittenNote>tiap kontribusi tercatat rapi di paspor sipilmu</HandwrittenNote>
        </div>

        <div className="tactile-card-sm bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 pb-4 mb-5 border-b border-[#D2DCD4]">
            <div>
              <div className="text-xs font-bold text-[#145C43]">Perjalanan · 5 Stempel</div>
              <h3 className="font-display text-lg font-extrabold text-[#0A0F0D]">
                Paspor Warga Aktif CIVORA
              </h3>
            </div>
            <span className="font-mono-tech text-xs font-extrabold text-[#0A0F0D] tabular-nums">
              {unlockedCount}/{stamps.length}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {visibleStamps.map((stamp) => {
              const Icon = stamp.icon;
              return (
                <div
                  key={stamp.id}
                  className="flex flex-col items-center text-center gap-2.5 p-3 rounded-2xl hover:bg-[#F4F6F1] transition-colors"
                >
                  <div className="relative">
                    <div
                      className={`w-20 h-20 rounded-full flex items-center justify-center transition-transform hover:scale-105 ${
                        stamp.unlocked
                          ? `${stamp.color} border-2 border-[#0A0F0D] shadow-[3px_3px_0px_#0A0F0D] text-[#0A0F0D]`
                          : "bg-[#F4F6F1] border-2 border-dashed border-[#0A0F0D]/30 text-[#64756D]"
                      }`}
                    >
                      <Icon className="w-8 h-8" strokeWidth={2.3} aria-hidden="true" />
                    </div>
                    <span
                      className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full border-[1.5px] border-[#0A0F0D] flex items-center justify-center ${
                        stamp.unlocked
                          ? "bg-[#112822] text-[#D6EE30]"
                          : "bg-white text-[#4F6259]"
                      }`}
                    >
                      {stamp.unlocked ? (
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Lock className="w-3 h-3" aria-hidden="true" />
                      )}
                    </span>
                  </div>
                  <div className="space-y-0.5">
                    <div className="text-xs font-extrabold text-[#0A0F0D]">{stamp.title}</div>
                    <p className="text-[11px] text-[#4F6259] leading-snug">{stamp.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============================================================
          ROW 3: ACCOUNT SETTINGS FORM + MEMBERSHIPS & VOLUNTEER LOG
         ============================================================ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        <form
          onSubmit={handleSave}
          className="lg:col-span-5 tactile-card-sm bg-white p-6 sm:p-7 space-y-4"
        >
          <div className="flex items-center gap-2.5 pb-2 border-b border-[#D2DCD4]">
            <TactileIconTile bgClass="bg-[#BAE6FD]" size="sm">
              <Sparkles className="w-4 h-4" strokeWidth={2.4} aria-hidden="true" />
            </TactileIconTile>
            <h2 className="font-display text-lg font-extrabold text-[#0A0F0D]">Informasi Akun</h2>
          </div>

          {savedMsg && (
            <div className="rounded-xl border-2 border-[#0A0F0D] bg-[#EEF7E0] px-4 py-2.5 text-xs font-extrabold text-[#0A0F0D]">
              {savedMsg}
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="prof-name" className="text-xs font-bold text-[#0A0F0D]">
              Nama Lengkap
            </label>
            <input
              id="prof-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full h-11 px-4 rounded-xl border-2 border-[#0A0F0D]/25 bg-[#F4F6F1] text-sm focus:bg-white focus:border-[#0A0F0D]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="prof-email" className="text-xs font-bold text-[#0A0F0D]">
              Email
            </label>
            <input
              id="prof-email"
              type="email"
              disabled
              value={summary?.user.email || ""}
              className="w-full h-11 px-4 rounded-xl border-2 border-[#D2DCD4] bg-[#EAF0E7] text-sm text-[#4F6259]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="prof-phone" className="text-xs font-bold text-[#0A0F0D]">
              Nomor Telepon
            </label>
            <input
              id="prof-phone"
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full h-11 px-4 rounded-xl border-2 border-[#0A0F0D]/25 bg-[#F4F6F1] text-sm focus:bg-white focus:border-[#0A0F0D]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="prof-bio" className="text-xs font-bold text-[#0A0F0D]">
              Bio / Minat Kontribusi
            </label>
            <textarea
              id="prof-bio"
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full p-3.5 rounded-xl border-2 border-[#0A0F0D]/25 bg-[#F4F6F1] text-sm focus:bg-white focus:border-[#0A0F0D]"
            />
          </div>

          <Button type="submit" className="w-full" disabled={saving}>
            <Save className="w-4 h-4" aria-hidden="true" />
            {saving ? "Menyimpan..." : "Simpan Perubahan"}
          </Button>
        </form>

        <div className="lg:col-span-7 space-y-6">
          <div className="tactile-card-sm bg-white p-6 space-y-4">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#D2DCD4]">
              <h3 className="font-display text-base font-extrabold text-[#0A0F0D] flex items-center gap-2.5">
                <TactileIconTile bgClass="bg-[#86EFAC]" size="sm">
                  <Building2 className="w-4 h-4" strokeWidth={2.4} aria-hidden="true" />
                </TactileIconTile>
                Keanggotaan Organisasi
              </h3>
              <Link
                href="/dashboard/organizations"
                className="text-xs font-extrabold text-[#145C43] hover:underline"
              >
                Kelola →
              </Link>
            </div>

            {memberships.length === 0 ? (
              <p className="text-xs sm:text-sm text-[#4F6259]">
                Anda belum terhubung dengan organisasi komunitas atau institusi.{" "}
                <Link href="/dashboard/organizations" className="text-[#145C43] font-bold underline">
                  Ajukan di sini
                </Link>
                .
              </p>
            ) : (
              <ul className="divide-y divide-[#D2DCD4]">
                {memberships.map((m) => (
                  <li
                    key={m.id}
                    className="py-3.5 flex flex-wrap items-center justify-between gap-2"
                  >
                    <div>
                      <div className="text-sm font-extrabold text-[#0A0F0D]">
                        {m.organization?.name}
                      </div>
                      <div className="text-xs text-[#4F6259]">
                        {ORG_TYPE_LABELS[m.organization?.type || ""] || m.organization?.type} ·
                        Peran: {m.member_role}
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#EEF7E0] border border-[#0A0F0D]/30 px-3 py-0.5 text-xs font-bold text-[#0A0F0D]">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#145C43]" aria-hidden="true" />
                      {m.organization?.verification_status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="tactile-card-sm bg-white p-6 space-y-4">
            <div className="flex items-center gap-2.5 pb-2 border-b border-[#D2DCD4]">
              <TactileIconTile bgClass="bg-[#FDE047]" size="sm">
                <Award className="w-4 h-4" strokeWidth={2.4} aria-hidden="true" />
              </TactileIconTile>
              <h3 className="font-display text-base font-extrabold text-[#0A0F0D]">
                Riwayat Kegiatan Relawan
              </h3>
            </div>

            {!summary || summary.activities_joined.length === 0 ? (
              <p className="text-xs sm:text-sm text-[#4F6259]">
                Belum ada riwayat partisipasi kegiatan relawan.
              </p>
            ) : (
              <ul className="divide-y divide-[#D2DCD4]">
                {summary.activities_joined.map(({ registration, activity }) => (
                  <li
                    key={registration.id}
                    className="py-3.5 flex flex-wrap items-center justify-between gap-2"
                  >
                    <div className="space-y-0.5">
                      <div className="text-sm font-extrabold text-[#0A0F0D]">{activity.title}</div>
                      <div className="text-xs text-[#4F6259] flex items-center gap-2">
                        <span>{activity.organization?.name}</span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3 h-3" aria-hidden="true" />
                          {formatDateTime(activity.start_at)}
                        </span>
                      </div>
                    </div>
                    <span
                      className={`rounded-full border border-[#0A0F0D]/30 px-3 py-0.5 text-xs font-bold ${
                        registration.status === "attended"
                          ? "bg-[#D6EE30] text-[#0A0F0D]"
                          : "bg-[#EAF4F8] text-[#185D7A]"
                      }`}
                    >
                      {registration.status === "attended" ? "Hadir Terkonfirmasi" : "Terdaftar"}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
