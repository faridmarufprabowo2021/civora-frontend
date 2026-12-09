"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  BookOpen,
  Check,
  CheckCircle2,
  FileWarning,
  HandHeart,
  MapPin,
  Megaphone,
  Minus,
  Plus,
  RefreshCw,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { PublicNavbar } from "@/components/civora/PublicNavbar";
import { Footer } from "@/components/civora/Footer";
import { CivicMap, MapMarkerPoint } from "@/components/civora/CivicMap";
import { BeforeAfterCard } from "@/components/civora/BeforeAfterCard";
import {
  ActionabilityBadge,
  EmptyState,
  SimulationBanner,
  StatusBadge,
} from "@/components/ui/primitives";
import { CountUpValue, ScrollProgressRail } from "@/components/ui/motion";
import {
  HandwrittenNote,
  HighlightMarker,
  TactileReveal,
  TiltedCard,
} from "@/components/ui/tactile-motion";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import {
  ActionNetworkItem,
  Activity,
  ActivityImpactReport,
  AnalyticsOverview,
  Report,
} from "@/lib/types";

interface TransparencyFeed {
  impact_showcase: {
    impact: ActivityImpactReport;
    activity: Activity;
    linked_report?: Report | null;
  }[];
}

interface RoleScenario {
  id: string;
  label: string;
  badge: string;
  beforeTitle: string;
  beforeText: string;
  actionTitle: string;
  actionText: string;
  afterTitle: string;
  afterText: string;
  ctaHref: string;
  ctaLabel: string;
}

const ROLE_SCENARIOS: RoleScenario[] = [
  {
    id: "warga",
    label: "Warga Pelapor",
    badge: "Peran · Warga & Relawan",
    beforeTitle: "Sebelum pakai CIVORA",
    beforeText:
      "\"Lampu jalan mati dan drainase mampet depan gang sudah diadukan berkali-kali di grup warga, tapi bingung lapor ke mana dan tidak pernah tahu progresnya.\"",
    actionTitle: "Aksi di CIVORA Report",
    actionText:
      "Pin lokasi di peta Semarang, unggah foto lapangan, sistem otomatis mengecek duplikat radius 400m dan menerbitkan kode lacak CVR-2027-XXX.",
    afterTitle: "Hasil yang langsung terlihat",
    afterText:
      "Setiap pergantian status tercatat terbuka di timeline audit. Warga bisa ikut mendukung atau mendaftar jadi relawan aksi di dekat rumahnya.",
    ctaHref: "/dashboard/reports/new",
    ctaLabel: "Coba kirim laporan baru",
  },
  {
    id: "komunitas",
    label: "Komunitas & Kampus",
    badge: "Peran · Komunitas Terverifikasi",
    beforeTitle: "Sebelum pakai CIVORA",
    beforeText:
      "\"Kami punya puluhan relawan mahasiswa siap kerja bakti akhir pekan, tapi sulit menemukan titik masalah yang benar-benar terverifikasi dan butuh bantuan.\"",
    actionTitle: "Aksi di CIVORA Action Network",
    actionText:
      "Pilih isu berlabel 'Bisa Ditangani Komunitas' atau 'Kolaborasi', konversi menjadi kegiatan relawan berkuota, catat kehadiran, dan unggah foto Before/After.",
    afterTitle: "Hasil yang terukur & kredibel",
    afterText:
      "Jam kontribusi relawan terakumulasi otomatis di analitik kota dan laporan warga resmi ditutup dengan bukti perbandingan visual.",
    ctaHref: "/community",
    ctaLabel: "Lihat peluang aksi komunitas",
  },
  {
    id: "instansi",
    label: "Mitra Instansi",
    badge: "Peran · Instansi & Pemerintah",
    beforeTitle: "Sebelum pakai CIVORA",
    beforeText:
      "\"Aduan duplikat menumpuk di banyak kanal sehingga tim lapangan sulit memprioritaskan mana yang mendesak ditangani dinas dan mana yang bisa kolaborasi.\"",
    actionTitle: "Aksi di Smart Triage & Insight",
    actionText:
      "Terima eskalasi isu terstruktur lengkap dengan koordinat, urgensi, tanggapi usulan warga di CIVORA Voice, dan perbarui progres resmi di log audit.",
    afterTitle: "Hasil tata kelola lebih transparan",
    afterText:
      "Beban teknis terbagi rapi antara dinas dan komunitas terverifikasi, sementara data sebaran wilayah siap diekspor ke CSV UTF-8.",
    ctaHref: "/transparency",
    ctaLabel: "Lihat analitik & transparansi",
  },
];

interface ModuleSpec {
  num: string;
  code: string;
  name: string;
  shortTitle: string;
  href: string;
  ctaLabel: string;
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>;
  pahami: string;
  caraKerja: string[];
  dampak: string;
  previewBadge: string;
}

const ECOSYSTEM_MODULES: ModuleSpec[] = [
  {
    num: "01",
    code: "M1",
    name: "CIVORA Report",
    shortTitle: "Pelaporan Isu Berpeta & Deteksi Duplikat",
    href: "/issues",
    ctaLabel: "Buka Peta & Laporan",
    icon: FileWarning,
    pahami:
      "Warga menandai koordinat masalah langsung di peta OpenStreetMap lengkap dengan foto bukti. Sistem mengecek laporan serupa dalam radius 400m agar energi penanganan tidak terpecah.",
    caraKerja: [
      "Pin lokasi Leaflet + unggah foto lapangan",
      "Smart Triage merekomendasikan jalur (dengan tinjauan manusia)",
      "7 status resmi dari Terkirim hingga Selesai",
    ],
    dampak: "Laporan tidak hilang di kotak hitam—setiap pembaruan status tercatat dalam log audit permanen.",
    previewBadge: "/issues · Peta Interaktif",
  },
  {
    num: "02",
    code: "M2",
    name: "CIVORA Action Network",
    shortTitle: "Jembatan Laporan ke Mobilisasi Relawan",
    href: "/community",
    ctaLabel: "Jelajahi Action Network",
    icon: HandHeart,
    pahami:
      "Isu yang lolos verifikasi dengan kategori Komunitas atau Kolaborasi dapat langsung dikonversi organisasi/kampus terverifikasi menjadi kegiatan gotong royong terstruktur.",
    caraKerja: [
      "Filter isu siap aksi per kecamatan Semarang",
      "Pendaftaran relawan dengan pantauan kuota & presensi",
      "Penutupan laporan lewat laporan dampak Before/After",
    ],
    dampak: "Masalah lingkungan yang bisa diselesaikan bersama langsung bergerak tanpa menunggu antrean panjang.",
    previewBadge: "/community · Mobilisasi",
  },
  {
    num: "03",
    code: "M3",
    name: "CIVORA Voice",
    shortTitle: "Aspirasi & Usulan Pembangunan Warga",
    href: "/voice",
    ctaLabel: "Buka CIVORA Voice",
    icon: Megaphone,
    pahami:
      "Ruang bagi warga mengajukan usulan perbaikan fasilitas kota secara terstruktur: rumusan masalah, solusi yang diusulkan, dan estimasi manfaat bagi lingkungan.",
    caraKerja: [
      "Dukungan adil 1 akun = 1 suara untuk mencegah manipulasi",
      "Diskusi terbuka dan tanggapan resmi mitra instansi",
      "Label jelas sebagai masukan partisipatif non-mengikat",
    ],
    dampak: "Aspirasi warga terdokumentasi rapi sehingga mudah dijadikan bahan musyawarah & program kerja.",
    previewBadge: "/voice · Partisipasi",
  },
  {
    num: "04",
    code: "M4",
    name: "CIVORA Service",
    shortTitle: "Direktori Layanan Publik Tervalidasi",
    href: "/services",
    ctaLabel: "Cari Layanan Publik",
    icon: BookOpen,
    pahami:
      "Panduan cepat mencari syarat administrasi, jam layanan, lokasi, dan kontak resmi layanan warga, kesehatan, serta infrastruktur tanpa bingung informasi kedaluwarsa.",
    caraKerja: [
      "Pencarian instan berdasarkan kata kunci dan kategori",
      "Wajib mencantumkan sumber resmi & tanggal verifikasi",
      "Akses mudah dari ponsel tanpa perlu login",
    ],
    dampak: "Mengurangi kebingungan warga soal prosedur layanan dan menekan kesalahan berkas di loket.",
    previewBadge: "/services · Direktori",
  },
  {
    num: "05",
    code: "M5",
    name: "CIVORA Transparency",
    shortTitle: "Timeline Akuntabilitas & Slider Before/After",
    href: "/transparency",
    ctaLabel: "Periksa Bukti Transparansi",
    icon: CheckCircle2,
    pahami:
      "Semua progres penanganan laporan dapat diperiksa publik secara kronologis, lengkap dengan perbandingan foto Sebelum dan Sesudah aksi yang bisa digeser langsung.",
    caraKerja: [
      "Slider interaktif Before/After di setiap aksi selesai",
      "Atribusi transparan antara admin, komunitas, dan instansi",
      "Riwayat status append-only yang tidak bisa dimanipulasi",
    ],
    dampak: "Membangun kembali kepercayaan publik lewat bukti lapangan yang nyata, bukan sekadar klaim selesai.",
    previewBadge: "/transparency · Bukti Nyata",
  },
  {
    num: "06",
    code: "M6",
    name: "CIVORA Insight",
    shortTitle: "Analitik Wilayah & Ekspor CSV Terbuka",
    href: "/transparency#analitik",
    ctaLabel: "Lihat Analitik & Unduh CSV",
    icon: BarChart3,
    pahami:
      "Dashboard indikator kinerja sipil yang dihitung langsung dari database—mulai dari rasio penyelesaian, median waktu penanganan, hingga total jam kontribusi relawan.",
    caraKerja: [
      "Grafik sebaran kategori dan tren bulanan Semarang",
      "Rumus KPI terbuka dan dapat diverifikasi",
      "Ekspor laporan CSV UTF-8 sekali klik untuk riset/audit",
    ],
    dampak: "Membantu pengambil keputusan dan kampus memetakan prioritas wilayah berbasis data riil.",
    previewBadge: "/transparency · Data Insight",
  },
];

const WAYPOINTS = [
  { id: "hero", label: "Beranda" },
  { id: "peran", label: "Untuk Siapa" },
  { id: "perbandingan", label: "Kenapa CIVORA" },
  { id: "modul", label: "6 Modul" },
  { id: "peta-live", label: "Peta Live" },
  { id: "bukti", label: "Bukti Aksi" },
];

export default function HomePage() {
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [reports, setReports] = useState<Report[]>([]);
  const [actionItems, setActionItems] = useState<ActionNetworkItem[]>([]);
  const [impactShowcase, setImpactShowcase] = useState<TransparencyFeed["impact_showcase"]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");

  const [activeRoleIdx, setActiveRoleIdx] = useState(0);
  const [activeModuleIdx, setActiveModuleIdx] = useState(0);
  const [previewTab, setPreviewTab] = useState<"pahami" | "cara" | "dampak">("pahami");

  const loadData = useCallback(async () => {
    setLoading(true);
    setFetchError("");
    try {
      const [ovRes, repRes, actRes, feedRes] = await Promise.all([
        apiFetch<AnalyticsOverview>("/api/v1/analytics/overview"),
        apiFetch<Report[]>("/api/v1/reports?limit=8"),
        apiFetch<ActionNetworkItem[]>("/api/v1/action-network"),
        apiFetch<TransparencyFeed>("/api/v1/transparency/feed"),
      ]);
      setOverview(ovRes.data);
      setReports(repRes.data);
      setActionItems(actRes.data.slice(0, 4));
      setImpactShowcase((feedRes.data.impact_showcase || []).slice(0, 2));
    } catch {
      setFetchError("Sebagian data live gagal dimuat dari API. Coba muat ulang.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const mapMarkers: MapMarkerPoint[] = reports.map((r) => ({
    id: r.id,
    tracking_code: r.tracking_code,
    title: r.title,
    subtitle: r.address_text,
    status: r.status,
    latitude: r.latitude,
    longitude: r.longitude,
    href: `/issues/${r.id}`,
  }));

  const activeRole = ROLE_SCENARIOS[activeRoleIdx];
  const activeModule = ECOSYSTEM_MODULES[activeModuleIdx];
  const ActiveModuleIcon = activeModule.icon;

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F1]">
      <ScrollProgressRail waypoints={WAYPOINTS} />
      <PublicNavbar heroDark />

      <main id="main-content" className="flex-1">
        {/* ============================================================
            SECTION 1: DARK FOREST ARCHITECTURAL GRID HERO (Ailene DNA)
           ============================================================ */}
        <section
          id="hero"
          className="hero-forest-grid relative text-[#F3F6F2] border-b-2 border-[#0A0F0D] overflow-x-clip"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-16 sm:pb-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
              {/* Left: Massive Editorial Display Headline + Highlight Marker + Tactile CTA */}
              <div className="lg:col-span-6 space-y-6">
                <div className="inline-flex items-center gap-2 rounded-full bg-[#193830] border border-white/15 px-3.5 py-1.5 text-xs font-semibold text-[#F3F6F2]">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="civic-beacon-ring absolute inline-flex h-full w-full rounded-full bg-[#D6EE30]" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#D6EE30]" />
                  </span>
                  <span className="font-mono-tech uppercase tracking-wider text-[11px] text-[#D6EE30]">
                    Pilot Kota Semarang · Techcomfest 2027
                  </span>
                </div>

                <h1 className="font-display font-extrabold text-[2.55rem] sm:text-[3.5rem] lg:text-[4rem] leading-[1.05] tracking-[-0.03em] text-[#F3F6F2]">
                  Dari laporan warga sampai{" "}
                  <HighlightMarker immediate rotate={-1.4} delay={0.1}>
                    aksi nyata
                  </HighlightMarker>{" "}
                  di lapangan.
                </h1>

                <p className="text-base sm:text-lg text-[#B4C7BE] leading-relaxed max-w-xl">
                  Bukan sekadar kotak aduan satu arah. Di CIVORA, setiap laporan berpeta terhubung
                  ke verifikasi terbuka, komunitas relawan, mitra instansi, sampai bukti foto
                  Before/After yang bisa diaudit publik.
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <Link
                    href="/dashboard/reports/new"
                    className="tactile-btn group inline-flex items-center justify-center gap-2.5 rounded-full bg-[#D6EE30] text-[#0A0F0D] hover:bg-[#C5DE1E] px-6 min-h-12 text-sm sm:text-base font-extrabold"
                  >
                    <span>Laporkan Isu Sekarang</span>
                    <ArrowRight
                      className="w-4 h-4 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                  <Link
                    href="/login"
                    className="civic-studio-link gap-1.5 min-h-11 text-sm font-bold text-[#F3F6F2] hover:text-[#D6EE30]"
                  >
                    Coba akun demo 1-klik
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>

                {/* Live Telemetry Proof Strip */}
                <div className="pt-6 mt-2 border-t border-white/12 grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div>
                    <div className="font-display text-2xl sm:text-3xl font-extrabold text-[#D6EE30] tabular-nums">
                      <CountUpValue value={overview?.kpis.verified_reports ?? 0} />
                    </div>
                    <div className="text-xs text-[#B4C7BE] mt-0.5">Laporan Terverifikasi</div>
                  </div>
                  <div>
                    <div className="font-display text-2xl sm:text-3xl font-extrabold text-[#F3F6F2] tabular-nums">
                      <CountUpValue value={overview?.kpis.resolution_rate_percent ?? 0} decimals={1} suffix="%" />
                    </div>
                    <div className="text-xs text-[#B4C7BE] mt-0.5">Rasio Penyelesaian</div>
                  </div>
                  <div>
                    <div className="font-display text-2xl sm:text-3xl font-extrabold text-[#F3F6F2] tabular-nums">
                      <CountUpValue value={overview?.kpis.active_communities ?? 0} />
                    </div>
                    <div className="text-xs text-[#B4C7BE] mt-0.5">Komunitas Aktif</div>
                  </div>
                  <div>
                    <div className="font-display text-2xl sm:text-3xl font-extrabold text-[#F3F6F2] tabular-nums">
                      <CountUpValue value={overview?.kpis.total_volunteer_hours ?? 0} suffix="j" />
                    </div>
                    <div className="text-xs text-[#B4C7BE] mt-0.5">Jam Relawan Aktif</div>
                  </div>
                </div>
              </div>

              {/* Right: Signature 4 Tilted Connected Workflow Cards */}
              <div className="lg:col-span-6 relative">
                {/* Subtle dotted SVG connector web behind cards on sm+ */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 560 440"
                  fill="none"
                  className="hidden sm:block absolute inset-0 w-full h-full pointer-events-none opacity-45"
                >
                  <path
                    d="M150 110 C 260 75, 320 130, 410 115"
                    stroke="#D6EE30"
                    strokeWidth="2"
                    strokeDasharray="5 6"
                  />
                  <path
                    d="M410 185 C 340 245, 220 220, 155 295"
                    stroke="#D6EE30"
                    strokeWidth="2"
                    strokeDasharray="5 6"
                  />
                  <path
                    d="M195 340 C 280 370, 345 335, 410 340"
                    stroke="#D6EE30"
                    strokeWidth="2"
                    strokeDasharray="5 6"
                  />
                </svg>

                <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                  {/* Card 1: Lapor & Pin Peta */}
                  <TiltedCard tilt={-2} delay={0.05} immediate>
                    <div className="tactile-card p-4 sm:p-5 bg-white text-[#0A0F0D] space-y-3 h-full flex flex-col justify-between">
                      <div className="space-y-2.5">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#112822] text-[#D6EE30] px-2.5 py-0.5 font-mono-tech text-[10px] font-bold uppercase tracking-wider">
                          Langkah 1 · Report
                        </span>
                        <h2 className="text-base sm:text-lg font-extrabold text-[#0A0F0D] leading-snug">
                          Tandai Peta &amp; Foto
                        </h2>
                        <div className="rounded-xl bg-[#F4F6F1] border border-[#0A0F0D]/20 p-2.5 text-xs text-[#43544C] space-y-1">
                          <div className="flex items-center justify-between font-mono-tech text-[10px] text-[#145C43] font-bold">
                            <span>-7.025, 110.435</span>
                            <span>Cek 400m ✓</span>
                          </div>
                          <p className="text-[11px] leading-snug">
                            Deteksi otomatis duplikat laporan sebelum tiket terbit.
                          </p>
                        </div>
                      </div>
                      <Link
                        href="/dashboard/reports/new"
                        className="inline-flex items-center justify-between rounded-full bg-[#112822] text-[#F3F6F2] hover:bg-[#193830] px-3.5 py-2 text-xs font-bold transition-colors"
                      >
                        <span>Kirim laporan</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#D6EE30]" aria-hidden="true" />
                      </Link>
                    </div>
                  </TiltedCard>

                  {/* Card 2: FULL ELECTRIC LIME HIGHLIGHT CARD */}
                  <TiltedCard tilt={1.8} delay={0.12} immediate className="sm:translate-y-4">
                    <div className="tactile-lime-card p-4 sm:p-5 space-y-3 h-full flex flex-col justify-between">
                      <div className="space-y-2.5">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0A0F0D] text-[#D6EE30] px-2.5 py-0.5 font-mono-tech text-[10px] font-bold uppercase tracking-wider">
                          Langkah 2 · Triage
                        </span>
                        <h2 className="text-base sm:text-lg font-extrabold text-[#0A0F0D] leading-snug">
                          Pilah Jalur Aksi
                        </h2>
                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                          <span className="rounded-full bg-white border border-[#0A0F0D] px-2 py-0.5 text-[10px] font-bold text-[#0A0F0D]">
                            Komunitas
                          </span>
                          <span className="rounded-full bg-[#112822] text-[#D6EE30] px-2 py-0.5 text-[10px] font-bold">
                            Kolaborasi
                          </span>
                          <span className="rounded-full bg-white border border-[#0A0F0D] px-2 py-0.5 text-[10px] font-bold text-[#0A0F0D]">
                            Instansi
                          </span>
                        </div>
                        <p className="text-xs text-[#0A0F0D]/85 leading-snug">
                          Smart Triage + verifikasi manusia tentukan jalur tercepat.
                        </p>
                      </div>
                      <Link
                        href="/issues"
                        className="inline-flex items-center justify-between rounded-full bg-[#0A0F0D] text-[#F3F6F2] hover:bg-[#193830] px-3.5 py-2 text-xs font-bold transition-colors"
                      >
                        <span>Jelajahi peta isu</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#D6EE30]" aria-hidden="true" />
                      </Link>
                    </div>
                  </TiltedCard>

                  {/* Card 3: Mobilisasi Relawan */}
                  <TiltedCard tilt={-1.5} delay={0.18} immediate>
                    <div className="tactile-card p-4 sm:p-5 bg-white text-[#0A0F0D] space-y-3 h-full flex flex-col justify-between">
                      <div className="space-y-2.5">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#112822] text-[#D6EE30] px-2.5 py-0.5 font-mono-tech text-[10px] font-bold uppercase tracking-wider">
                          Langkah 3 · Action
                        </span>
                        <h2 className="text-base sm:text-lg font-extrabold text-[#0A0F0D] leading-snug">
                          Mobilisasi Relawan
                        </h2>
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-[11px] font-bold text-[#0A0F0D]">
                            <span>Kuota Gotong Royong</span>
                            <span className="font-mono-tech text-[#145C43]">Aktif</span>
                          </div>
                          <div className="h-2.5 rounded-full bg-[#EAF0E7] border border-[#0A0F0D] overflow-hidden">
                            <div className="h-full w-3/4 bg-[#D6EE30] border-r border-[#0A0F0D]" />
                          </div>
                        </div>
                      </div>
                      <Link
                        href="/community"
                        className="inline-flex items-center justify-between rounded-full bg-[#112822] text-[#F3F6F2] hover:bg-[#193830] px-3.5 py-2 text-xs font-bold transition-colors"
                      >
                        <span>Gabung aksi</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#D6EE30]" aria-hidden="true" />
                      </Link>
                    </div>
                  </TiltedCard>

                  {/* Card 4: Bukti Before/After */}
                  <TiltedCard tilt={1.5} delay={0.24} immediate className="sm:translate-y-4">
                    <div className="tactile-card p-4 sm:p-5 bg-white text-[#0A0F0D] space-y-3 h-full flex flex-col justify-between">
                      <div className="space-y-2.5">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#112822] text-[#D6EE30] px-2.5 py-0.5 font-mono-tech text-[10px] font-bold uppercase tracking-wider">
                          Langkah 4 · Audit
                        </span>
                        <h2 className="text-base sm:text-lg font-extrabold text-[#0A0F0D] leading-snug">
                          Bukti Before / After
                        </h2>
                        <div className="grid grid-cols-2 gap-1.5">
                          <div className="rounded-lg bg-[#EAF0E7] border border-[#0A0F0D]/25 px-2 py-1.5 text-[10px] font-bold text-[#43544C] text-center">
                            Sebelum
                          </div>
                          <div className="rounded-lg bg-[#D6EE30] border border-[#0A0F0D] px-2 py-1.5 text-[10px] font-extrabold text-[#0A0F0D] text-center">
                            Sesudah ✓
                          </div>
                        </div>
                      </div>
                      <Link
                        href="/transparency"
                        className="inline-flex items-center justify-between rounded-full bg-[#112822] text-[#F3F6F2] hover:bg-[#193830] px-3.5 py-2 text-xs font-bold transition-colors"
                      >
                        <span>Cek transparansi</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#D6EE30]" aria-hidden="true" />
                      </Link>
                    </div>
                  </TiltedCard>
                </div>

                <div className="mt-7 sm:mt-9 flex justify-center sm:justify-end">
                  <HandwrittenNote tone="dark" arrow="up-left">
                    satu siklus tertutup, terbuka diaudit semua warga
                  </HandwrittenNote>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Transparent Semarang Pilot Notice */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
          <SimulationBanner />
          {fetchError && (
            <div className="mt-3 rounded-2xl border-2 border-[#B82D2D] bg-[#FBECEC] px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-sm text-[#B82D2D]">
              <span className="inline-flex items-center gap-2 font-semibold">
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                {fetchError}
              </span>
              <button
                type="button"
                onClick={loadData}
                className="tactile-pill-sm inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-[#0A0F0D]"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                Muat ulang
              </button>
            </div>
          )}
        </div>

        {/* ============================================================
            SECTION 2: INTERACTIVE ROLE SCENARIO SWITCHER
           ============================================================ */}
        <section id="peran" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <TactileReveal className="lg:col-span-5 space-y-5">
              <HandwrittenNote>siapa aja yang bisa gerak di sini?</HandwrittenNote>
              <h2 className="font-display font-extrabold text-3xl sm:text-[2.75rem] leading-[1.08] text-[#0A0F0D]">
                Satu ruang kolaborasi buat{" "}
                <HighlightMarker rotate={-1}>tiga peran</HighlightMarker> utama.
              </h2>
              <p className="text-base text-[#43544C] leading-relaxed">
                Masalah kota sering macet karena warga, komunitas, dan dinas jalan sendiri-sendiri.
                Pilih peran di kanan untuk melihat alur nyata yang terjadi di CIVORA.
              </p>
              <div className="pt-2">
                <HandwrittenNote arrow="right">
                  semua peran bisa dicoba pakai akun demo 1-klik
                </HandwrittenNote>
              </div>
            </TactileReveal>

            <div className="lg:col-span-7 space-y-4">
              {/* Tactile Persona Pill Tabs */}
              <div
                role="tablist"
                aria-label="Pilih skenario peran CIVORA"
                className="flex flex-wrap gap-2.5"
              >
                {ROLE_SCENARIOS.map((role, idx) => {
                  const active = idx === activeRoleIdx;
                  return (
                    <button
                      key={role.id}
                      role="tab"
                      type="button"
                      aria-selected={active}
                      onClick={() => setActiveRoleIdx(idx)}
                      className={`rounded-full px-4.5 py-2.5 text-xs sm:text-sm font-bold border-2 border-[#0A0F0D] transition-all ${
                        active
                          ? "bg-[#112822] text-[#D6EE30] shadow-[3px_3px_0px_#0A0F0D] -translate-y-0.5"
                          : "bg-white text-[#0A0F0D] hover:bg-[#EAF0E7]"
                      }`}
                    >
                      {role.label}
                    </button>
                  );
                })}
              </div>

              {/* Framed Scenario Window */}
              <div className="tactile-card overflow-hidden">
                <div className="bg-[#112822] text-[#F3F6F2] px-5 py-3.5 border-b-2 border-[#0A0F0D] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#D6EE30]" />
                    <span className="font-mono-tech text-xs font-bold text-[#D6EE30]">
                      {activeRole.badge}
                    </span>
                  </div>
                  <span className="text-xs text-[#B4C7BE]">Simulasi Alur Kerja</span>
                </div>

                <div className="p-5 sm:p-6 min-h-[300px]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeRole.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                      className="space-y-4"
                    >
                      {/* Bubble 1: Before */}
                      <div className="rounded-2xl bg-[#F4F6F1] border-2 border-[#0A0F0D]/15 p-4 space-y-1">
                        <div className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-[#4F6259]">
                          01 · {activeRole.beforeTitle}
                        </div>
                        <p className="text-sm text-[#43544C] leading-relaxed italic">
                          {activeRole.beforeText}
                        </p>
                      </div>

                      {/* Bubble 2: CIVORA Action (Soft Lime Highlight) */}
                      <div className="rounded-2xl bg-[#EEF7E0] border-2 border-[#0A0F0D] p-4 space-y-1 shadow-[3px_3px_0px_#0A0F0D]">
                        <div className="font-mono-tech text-[11px] font-extrabold uppercase tracking-wider text-[#145C43]">
                          02 · {activeRole.actionTitle}
                        </div>
                        <p className="text-sm font-medium text-[#0A0F0D] leading-relaxed">
                          {activeRole.actionText}
                        </p>
                      </div>

                      {/* Bubble 3: Verified Outcome (Dark Forest) */}
                      <div className="rounded-2xl bg-[#112822] text-[#F3F6F2] border-2 border-[#0A0F0D] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-[#D6EE30]">
                            03 · {activeRole.afterTitle}
                          </div>
                          <p className="text-sm text-[#F3F6F2]/90 leading-relaxed">
                            {activeRole.afterText}
                          </p>
                        </div>
                        <Link
                          href={activeRole.ctaHref}
                          className="tactile-pill-sm shrink-0 inline-flex items-center gap-1.5 rounded-full bg-[#D6EE30] text-[#0A0F0D] px-4 py-2 text-xs font-extrabold whitespace-nowrap"
                        >
                          {activeRole.ctaLabel}
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            SECTION 3: HIGH-CONTRAST COMPARISON DIPTYCH (White vs Lime)
           ============================================================ */}
        <section
          id="perbandingan"
          className="paper-editorial-grid border-y-2 border-[#0A0F0D]/12 py-16 sm:py-24"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <TactileReveal className="text-center max-w-3xl mx-auto space-y-4">
              <HandwrittenNote>kenapa harus bangun ekosistem baru?</HandwrittenNote>
              <h2 className="font-display font-extrabold text-3xl sm:text-[2.75rem] leading-[1.08] text-[#0A0F0D]">
                Bedanya portal aduan biasa sama{" "}
                <HighlightMarker rotate={-1.2}>CIVORA Action Network</HighlightMarker>
              </h2>
              <p className="text-base text-[#43544C]">
                Bukan hanya menumpuk tiket masalah, melainkan membagi jalur penyelesaian yang
                terukur antara instansi dan gotong royong terverifikasi.
              </p>
            </TactileReveal>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
              {/* Left: White Card — Conventional */}
              <TactileReveal delay={0.05}>
                <div className="tactile-card p-6 sm:p-8 h-full flex flex-col justify-between space-y-6">
                  <div className="space-y-4">
                    <span className="inline-flex items-center rounded-full bg-[#EAF0E7] border-2 border-[#0A0F0D] px-3.5 py-1 font-mono-tech text-xs font-bold uppercase tracking-wider text-[#0A0F0D]">
                      Portal Aduan Konvensional
                    </span>
                    <h3 className="font-display text-2xl sm:text-[1.75rem] font-extrabold text-[#0A0F0D] leading-snug">
                      Satu arah. Kirim tiket, lalu warga menunggu tanpa kepastian.
                    </h3>
                    <div className="rounded-2xl bg-[#F4F6F1] border-2 border-[#0A0F0D]/15 p-4 text-sm text-[#43544C] italic">
                      &ldquo;Laporan #4821 diterima. Status: Diproses — diperbarui 3 bulan lalu tanpa
                      foto lapangan atau kejelasan tindak lanjut.&rdquo;
                    </div>
                  </div>

                  <ul className="space-y-3 pt-2 border-t-2 border-[#0A0F0D]/10 text-sm text-[#43544C]">
                    <li className="flex items-start gap-2.5">
                      <span className="mt-0.5 w-5 h-5 rounded-full bg-[#FBECEC] border border-[#B82D2D] text-[#B82D2D] flex items-center justify-center shrink-0">
                        <X className="w-3 h-3" aria-hidden="true" />
                      </span>
                      <span>Laporan duplikat menumpuk di area yang sama tanpa deteksi koordinat.</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="mt-0.5 w-5 h-5 rounded-full bg-[#FBECEC] border border-[#B82D2D] text-[#B82D2D] flex items-center justify-center shrink-0">
                        <X className="w-3 h-3" aria-hidden="true" />
                      </span>
                      <span>Komunitas dan kampus lokal tidak punya jalur resmi untuk ikut membantu.</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="mt-0.5 w-5 h-5 rounded-full bg-[#FBECEC] border border-[#B82D2D] text-[#B82D2D] flex items-center justify-center shrink-0">
                        <X className="w-3 h-3" aria-hidden="true" />
                      </span>
                      <span>Status ditutup sepihak tanpa bukti perbandingan foto Before/After.</span>
                    </li>
                  </ul>
                </div>
              </TactileReveal>

              {/* Right: Electric Lime Card — CIVORA Action Network */}
              <TactileReveal delay={0.12}>
                <div className="tactile-lime-card p-6 sm:p-8 h-full flex flex-col justify-between space-y-6">
                  <div className="space-y-4">
                    <span className="inline-flex items-center rounded-full bg-[#112822] text-[#D6EE30] border-2 border-[#0A0F0D] px-3.5 py-1 font-mono-tech text-xs font-bold uppercase tracking-wider">
                      CIVORA Action Network
                    </span>
                    <h3 className="font-display text-2xl sm:text-[1.75rem] font-extrabold text-[#0A0F0D] leading-snug">
                      Terhubung dua jalur: Instansi + Komunitas, ditutup bukti nyata.
                    </h3>
                    <div className="rounded-2xl bg-white border-2 border-[#0A0F0D] shadow-[3px_3px_0px_#0A0F0D] p-4 text-sm text-[#0A0F0D]">
                      <div className="font-mono-tech text-[11px] font-extrabold text-[#145C43] mb-1">
                        CVR-2027-001 · Terverifikasi → Aksi Relawan → Selesai
                      </div>
                      &ldquo;18 relawan Karang Taruna &amp; kampus turun bersihkan sedimentasi
                      drainase. Foto Before/After terbit dan log audit terbuka untuk semua warga.&rdquo;
                    </div>
                  </div>

                  <div className="space-y-4 pt-2 border-t-2 border-[#0A0F0D]/15">
                    <ul className="space-y-3 text-sm font-medium text-[#0A0F0D]">
                      <li className="flex items-start gap-2.5">
                        <span className="mt-0.5 w-5 h-5 rounded-full bg-[#112822] text-[#D6EE30] flex items-center justify-center shrink-0">
                          <Check className="w-3 h-3" aria-hidden="true" />
                        </span>
                        <span>Cek duplikat radius 400m + Smart Triage dengan kontrol manusia.</span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <span className="mt-0.5 w-5 h-5 rounded-full bg-[#112822] text-[#D6EE30] flex items-center justify-center shrink-0">
                          <Check className="w-3 h-3" aria-hidden="true" />
                        </span>
                        <span>Organisasi terverifikasi bisa mengubah isu jadi aksi relawan resmi.</span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <span className="mt-0.5 w-5 h-5 rounded-full bg-[#112822] text-[#D6EE30] flex items-center justify-center shrink-0">
                          <Check className="w-3 h-3" aria-hidden="true" />
                        </span>
                        <span>Slider perbandingan Before/After + riwayat audit append-only.</span>
                      </li>
                    </ul>

                    <Link
                      href="/community"
                      className="tactile-btn inline-flex items-center gap-2 rounded-full bg-[#112822] text-[#F3F6F2] hover:bg-[#193830] px-5 py-2.5 text-xs sm:text-sm font-bold"
                    >
                      <span>Buka CIVORA Action Network</span>
                      <ArrowRight className="w-4 h-4 text-[#D6EE30]" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </TactileReveal>
            </div>
          </div>
        </section>

        {/* ============================================================
            SECTION 4: INTERACTIVE SPLIT 6-MODULE EXPLORER (Ailene DNA)
           ============================================================ */}
        <section id="modul" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <TactileReveal className="max-w-3xl space-y-3 mb-10 sm:mb-12">
            <HandwrittenNote>buka aja, semua modul saling nyambung</HandwrittenNote>
            <h2 className="font-display font-extrabold text-3xl sm:text-[2.75rem] leading-[1.08] text-[#0A0F0D]">
              6 modul dalam <HighlightMarker rotate={-1}>1 ekosistem utuh</HighlightMarker>.
            </h2>
            <p className="text-base text-[#43544C]">
              Pilih salah satu modul di kanan untuk melihat cara kerja dan dampaknya di jendela
              pratinjau interaktif.
            </p>
          </TactileReveal>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left Sticky Tilted Preview Window */}
            <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-5">
              <div className="tactile-card overflow-hidden sm:-rotate-[0.8deg] transition-transform duration-300 hover:rotate-0">
                {/* Dark Browser Top Bar */}
                <div className="bg-[#112822] text-[#F3F6F2] px-5 py-3.5 border-b-2 border-[#0A0F0D] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#D6EE30] text-[#0A0F0D] font-mono-tech text-xs font-extrabold border border-[#0A0F0D] shrink-0">
                      {activeModule.code}
                    </span>
                    <span className="font-bold text-sm truncate">{activeModule.name}</span>
                  </div>
                  <span className="font-mono-tech text-[11px] text-[#B4C7BE] shrink-0">
                    {activeModule.previewBadge}
                  </span>
                </div>

                {/* Preview Body */}
                <div className="p-5 sm:p-6 space-y-5 bg-white">
                  <div className="flex items-start gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-[#EEF7E0] border-2 border-[#0A0F0D] shadow-[2px_2px_0px_#0A0F0D] flex items-center justify-center text-[#0A0F0D] shrink-0">
                      <ActiveModuleIcon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="font-display text-xl font-extrabold text-[#0A0F0D] leading-snug">
                        {activeModule.shortTitle}
                      </h3>
                      <p className="text-xs text-[#4F6259] mt-0.5">
                        Modul {activeModule.num} dari 06 · Terhubung ke API &amp; basis data CIVORA
                      </p>
                    </div>
                  </div>

                  {/* 3 Interactive Mini Tabs */}
                  <div className="flex flex-wrap gap-2">
                    {[
                      { id: "pahami", label: "1 · Pahami" },
                      { id: "cara", label: "2 · Cara Kerja" },
                      { id: "dampak", label: "3 · Dampak Nyata" },
                    ].map((tab) => {
                      const active = previewTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setPreviewTab(tab.id as "pahami" | "cara" | "dampak")}
                          className={`rounded-full px-3.5 py-1.5 text-xs font-bold border-2 border-[#0A0F0D] transition-all ${
                            active
                              ? "bg-[#D6EE30] text-[#0A0F0D] shadow-[2px_2px_0px_#0A0F0D]"
                              : "bg-[#F4F6F1] text-[#43544C] hover:bg-white"
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Animated Tab Content */}
                  <div className="rounded-2xl bg-[#F4F6F1] border-2 border-[#0A0F0D]/15 p-4 min-h-[132px]">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={`${activeModule.code}-${previewTab}`}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.18 }}
                      >
                        {previewTab === "pahami" && (
                          <p className="text-sm text-[#0A0F0D] leading-relaxed">
                            {activeModule.pahami}
                          </p>
                        )}
                        {previewTab === "cara" && (
                          <ul className="space-y-2 text-sm text-[#0A0F0D]">
                            {activeModule.caraKerja.map((step, i) => (
                              <li key={step} className="flex items-start gap-2.5">
                                <span className="font-mono-tech text-[11px] font-extrabold rounded-full bg-[#112822] text-[#D6EE30] w-5 h-5 flex items-center justify-center shrink-0 mt-0.5">
                                  {i + 1}
                                </span>
                                <span>{step}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                        {previewTab === "dampak" && (
                          <div className="space-y-2">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#112822] text-[#D6EE30] px-2.5 py-0.5 font-mono-tech text-[10px] font-bold uppercase">
                              <ShieldCheck className="w-3 h-3" aria-hidden="true" />
                              Outcome Terukur
                            </span>
                            <p className="text-sm font-medium text-[#0A0F0D] leading-relaxed">
                              {activeModule.dampak}
                            </p>
                          </div>
                        )}
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Link
                  href={activeModule.href}
                  className="tactile-btn inline-flex items-center gap-2 rounded-full bg-[#D6EE30] text-[#0A0F0D] hover:bg-[#C5DE1E] px-5 py-2.5 text-sm font-extrabold"
                >
                  <span>{activeModule.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <HandwrittenNote arrow="up-left">
                  langsung aktif, tanpa mock palsu
                </HandwrittenNote>
              </div>
            </div>

            {/* Right Vertical Numbered Circle Stepper (01–06) */}
            <div className="lg:col-span-6 space-y-5">
              {/* Progress Bar */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-[#0A0F0D]">
                  <span>Eksplorasi Ekosistem CIVORA</span>
                  <span className="font-mono-tech text-[#145C43]">
                    0{activeModuleIdx + 1} / 0{ECOSYSTEM_MODULES.length}
                  </span>
                </div>
                <div className="h-3 w-full rounded-full bg-[#EAF0E7] border-2 border-[#0A0F0D] overflow-hidden p-0.5">
                  <motion.div
                    className="h-full rounded-full bg-[#D6EE30] border-r border-[#0A0F0D]"
                    animate={{ width: `${((activeModuleIdx + 1) / ECOSYSTEM_MODULES.length) * 100}%` }}
                    transition={{ type: "spring", stiffness: 280, damping: 28 }}
                  />
                </div>
              </div>

              {/* Numbered Accordion List */}
              <div className="relative space-y-3">
                <div
                  aria-hidden="true"
                  className="hidden sm:block absolute left-5 top-6 bottom-6 w-[2px] bg-[#0A0F0D]/15"
                />
                {ECOSYSTEM_MODULES.map((mod, idx) => {
                  const isOpen = idx === activeModuleIdx;
                  return (
                    <div
                      key={mod.code}
                      className={`relative rounded-2xl border-2 transition-all ${
                        isOpen
                          ? "bg-white border-[#0A0F0D] shadow-[4px_4px_0px_#0A0F0D]"
                          : "bg-white/70 border-[#D2DCD4] hover:border-[#0A0F0D]"
                      }`}
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => {
                          setActiveModuleIdx(idx);
                          setPreviewTab("pahami");
                        }}
                        className="w-full px-4 sm:px-5 py-4 flex items-center justify-between gap-3 text-left"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <span
                            className={`relative z-10 w-10 h-10 rounded-full border-2 border-[#0A0F0D] font-mono-tech text-xs font-extrabold flex items-center justify-center shrink-0 transition-colors ${
                              isOpen
                                ? "bg-[#D6EE30] text-[#0A0F0D] shadow-[2px_2px_0px_#0A0F0D]"
                                : "bg-[#F4F6F1] text-[#0A0F0D]"
                            }`}
                          >
                            {mod.num}
                          </span>
                          <div className="min-w-0">
                            <div className="font-mono-tech text-[11px] font-bold text-[#145C43]">
                              {mod.code} · {mod.name}
                            </div>
                            <div className="font-display font-extrabold text-base text-[#0A0F0D] truncate">
                              {mod.shortTitle}
                            </div>
                          </div>
                        </div>
                        <span
                          className={`w-8 h-8 rounded-full border-2 border-[#0A0F0D] flex items-center justify-center shrink-0 ${
                            isOpen ? "bg-[#112822] text-[#D6EE30]" : "bg-[#F4F6F1] text-[#0A0F0D]"
                          }`}
                        >
                          {isOpen ? (
                            <Minus className="w-4 h-4" aria-hidden="true" />
                          ) : (
                            <Plus className="w-4 h-4" aria-hidden="true" />
                          )}
                        </span>
                      </button>

                      <div className="shape-accord-panel" data-open={isOpen}>
                        <div className="shape-accord-inner">
                          <div className="px-4 sm:px-5 pb-4 pt-1 sm:pl-[4.75rem] space-y-3">
                            <p className="text-sm text-[#43544C] leading-relaxed">{mod.pahami}</p>
                            <Link
                              href={mod.href}
                              className="civic-studio-link gap-1.5 text-xs font-extrabold text-[#0A0F0D] hover:text-[#145C43]"
                            >
                              {mod.ctaLabel}
                              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            SECTION 5: LIVE GEOSPATIAL MAP & ACTIVE DISPATCH FEED
           ============================================================ */}
        <section
          id="peta-live"
          className="bg-[#EAF0E7]/75 border-y-2 border-[#0A0F0D]/12 py-16 sm:py-24"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-2 max-w-2xl">
                <HandwrittenNote>bukan screenshot statis — ini peta &amp; data aktif</HandwrittenNote>
                <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#0A0F0D] leading-tight">
                  Sebaran isu &amp; peluang aksi <HighlightMarker rotate={-1}>real-time</HighlightMarker>
                </h2>
              </div>
              <Link
                href="/issues"
                className="tactile-pill-sm inline-flex items-center gap-2 rounded-full bg-white text-[#0A0F0D] hover:bg-[#D6EE30] px-5 py-2.5 text-xs sm:text-sm font-extrabold self-start md:self-auto"
              >
                <span>Buka Peta Lengkap</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Interactive Leaflet Map */}
              <div className="lg:col-span-7 tactile-card p-3 sm:p-4 bg-white space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                  <span className="inline-flex items-center gap-2 text-xs font-extrabold text-[#0A0F0D]">
                    <MapPin className="w-4 h-4 text-[#145C43]" aria-hidden="true" />
                    Peta Sebaran Laporan — Kota Semarang
                  </span>
                  <span className="font-mono-tech text-[11px] font-bold rounded-full bg-[#EEF7E0] border border-[#0A0F0D]/30 px-2.5 py-0.5 text-[#0A0F0D]">
                    {reports.length} titik aktif
                  </span>
                </div>
                <CivicMap markers={mapMarkers} heightClass="h-[360px] sm:h-[430px]" />
              </div>

              {/* Active Action Network & Recent Reports Feed */}
              <div className="lg:col-span-5 space-y-4">
                <div className="tactile-card-sm p-5 space-y-4 bg-white">
                  <div className="flex items-center justify-between gap-2 pb-3 border-b-2 border-[#0A0F0D]/10">
                    <h3 className="font-display font-extrabold text-lg text-[#0A0F0D]">
                      Antrean Aksi Komunitas
                    </h3>
                    <Link
                      href="/community"
                      className="text-xs font-extrabold text-[#145C43] hover:underline"
                    >
                      Lihat semua →
                    </Link>
                  </div>

                  {loading ? (
                    <div className="space-y-3">
                      {[1, 2, 3].map((k) => (
                        <div
                          key={k}
                          className="h-20 rounded-xl bg-[#EAF0E7] animate-pulse border border-[#D2DCD4]"
                        />
                      ))}
                    </div>
                  ) : actionItems.length === 0 ? (
                    <EmptyState
                      icon={<Users className="w-5 h-5" />}
                      title="Belum ada antrean aksi"
                      description="Laporan berstatus komunitas akan muncul di sini."
                    />
                  ) : (
                    <div className="space-y-3">
                      {actionItems.map((item) => (
                        <Link
                          key={item.report.id}
                          href={`/issues/${item.report.id}`}
                          className="block rounded-2xl border-2 border-[#0A0F0D]/15 bg-[#F4F6F1] hover:bg-[#EEF7E0] hover:border-[#0A0F0D] p-3.5 transition-all space-y-2"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-1.5">
                            <span className="font-mono-tech text-[11px] font-bold text-[#145C43]">
                              {item.report.tracking_code}
                            </span>
                            <StatusBadge status={item.report.status} />
                          </div>
                          <div className="font-display font-extrabold text-sm text-[#0A0F0D] leading-snug line-clamp-2">
                            {item.report.title}
                          </div>
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4F6259]">
                            <ActionabilityBadge actionability={item.report.actionability} />
                            <span className="tabular-nums">
                              {formatDate(item.report.created_at)}
                            </span>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            SECTION 6: VERIFIED BEFORE/AFTER SHOWCASE + CLOSING CTA
           ============================================================ */}
        <section id="bukti" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 space-y-16">
          <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-2 max-w-2xl">
                <HandwrittenNote>geser slider buat lihat perubahannya</HandwrittenNote>
                <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#0A0F0D] leading-tight">
                  Bukti lapangan <HighlightMarker rotate={-1}>Before / After</HighlightMarker> terverifikasi
                </h2>
              </div>
              <Link
                href="/transparency"
                className="tactile-pill-sm inline-flex items-center gap-2 rounded-full bg-white text-[#0A0F0D] hover:bg-[#D6EE30] px-5 py-2.5 text-xs sm:text-sm font-extrabold self-start md:self-auto"
              >
                <span>Semua Bukti &amp; Analitik</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            {impactShowcase.length > 0 ? (
              <div className="grid grid-cols-1 gap-6">
                {impactShowcase.map((entry) => (
                  <BeforeAfterCard
                    key={entry.impact.id}
                    impact={entry.impact}
                    activity={entry.activity}
                    linkedReport={entry.linked_report}
                    compact
                  />
                ))}
              </div>
            ) : (
              <EmptyState
                icon={<CheckCircle2 className="w-5 h-5" />}
                title="Menyiapkan dokumentasi dampak"
                description="Bukti foto Before/After dari aksi komunitas yang selesai akan tampil di sini."
              />
            )}
          </div>

          {/* Closing Monumental Dark Forest CTA Card */}
          <TactileReveal>
            <div className="hero-forest-grid rounded-[1.75rem] border-2 border-[#0A0F0D] shadow-[6px_6px_0px_#0A0F0D] p-8 sm:p-12 lg:p-14 text-[#F3F6F2] flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="space-y-4 max-w-2xl">
                <HandwrittenNote tone="dark">mau langsung tes semua fiturnya?</HandwrittenNote>
                <h2 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-[2.75rem] leading-[1.08] text-[#F3F6F2]">
                  Uji seluruh siklus CIVORA dalam{" "}
                  <HighlightMarker rotate={-1.2}>1 klik akun demo</HighlightMarker>.
                </h2>
                <p className="text-sm sm:text-base text-[#B4C7BE] leading-relaxed">
                  Ganti peran seketika antara Warga Pelapor, Komunitas Terverifikasi, Mitra
                  Instansi, hingga Admin Moderasi tanpa perlu registrasi manual.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
                <Link
                  href="/login"
                  className="tactile-btn inline-flex items-center justify-center gap-2 rounded-full bg-[#D6EE30] text-[#0A0F0D] hover:bg-[#C5DE1E] px-6 min-h-12 text-sm font-extrabold"
                >
                  <span>Masuk Akun Demo 1-Klik</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/issues"
                  className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-white/25 bg-white/8 text-[#F3F6F2] hover:bg-white/15 px-6 min-h-12 text-sm font-bold transition-colors"
                >
                  <span>Jelajahi Peta Publik</span>
                </Link>
              </div>
            </div>
          </TactileReveal>
        </section>
      </main>

      <Footer />
    </div>
  );
}
