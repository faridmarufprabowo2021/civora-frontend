"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useLenis } from "lenis/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  AlertCircle,
  ArrowDown,
  ArrowRight,
  BarChart3,
  BookOpen,
  Box,
  Check,
  CheckCircle2,
  Compass,
  FileWarning,
  HandHeart,
  MapPin,
  Megaphone,
  Minus,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { PublicNavbar } from "@/components/civora/PublicNavbar";
import { Footer } from "@/components/civora/Footer";
import { CivicMap, MapMarkerPoint } from "@/components/civora/CivicMap";
import { BeforeAfterCard } from "@/components/civora/BeforeAfterCard";
import { CivicThreeScene } from "@/components/civora/CivicThreeScene";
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
  MagneticWrap,
  PerspectiveTiltCard,
  TactileReveal,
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

interface HeroCameraPreset {
  stage: number;
  code: string;
  shortLabel: string;
  title: string;
  meta: string;
  summary: string;
  href: string;
  cta: string;
}

const HERO_CAMERA_PRESETS: HeroCameraPreset[] = [
  {
    stage: 0,
    code: "00",
    shortLabel: "Kota",
    title: "Diorama 3D Ekosistem Sipil Semarang",
    meta: "4 Simpul Terhubung · Sinyal Real-Time",
    summary:
      "Putar panggung 3D atau klik salah satu simpul distrik untuk menelusuri alur tertutup dari titik laporan warga hingga bukti audit lapangan.",
    href: "#siklus-3d",
    cta: "Turun ke Tur 3D",
  },
  {
    stage: 1,
    code: "01",
    shortLabel: "Radar 400m",
    title: "Pin Peta & Deteksi Duplikat Radius 400m",
    meta: "M1 CIVORA Report · Haversine Check",
    summary:
      "Saat warga menandai titik masalah dan mengunggah foto, radar 400m otomatis mendeteksi laporan serupa agar dukungan warga terkonsolidasi.",
    href: "/dashboard/reports/new",
    cta: "Kirim Laporan",
  },
  {
    stage: 2,
    code: "02",
    shortLabel: "Triage",
    title: "Smart Triage dengan Verifikasi Manusia",
    meta: "Klasifikasi Jalur · Human-in-the-Loop",
    summary:
      "Sistem menyarankan tingkat urgensi dan memisahkan isu untuk Komunitas, Kolaborasi, atau Eskalasi Instansi sebelum disahkan moderator.",
    href: "/issues",
    cta: "Jelajahi Peta Isu",
  },
  {
    stage: 3,
    code: "03",
    shortLabel: "Relawan",
    title: "Mobilisasi Komunitas & Kampus Lokal",
    meta: "M2 Action Network · Kuota & Presensi",
    summary:
      "Organisasi dan unit kampus terverifikasi mengonversi isu siap-aksi menjadi jadwal gotong royong lengkap dengan kuota relawan dan pencatatan jam.",
    href: "/community",
    cta: "Gabung Aksi",
  },
  {
    stage: 4,
    code: "04",
    shortLabel: "Before/After",
    title: "Penutupan Bukti Foto Before / After",
    meta: "M5 Transparency · Audit Append-Only",
    summary:
      "Laporan hanya dinyatakan tuntas lewat dokumentasi foto Sebelum vs Sesudah dan riwayat status permanen yang terbuka diperiksa seluruh warga.",
    href: "/transparency",
    cta: "Cek Transparansi",
  },
];

interface StoryStageStep {
  stage: number;
  stepTag: string;
  code: string;
  title: string;
  coords: string;
  metric: string;
  description: string;
  pills: string[];
  href: string;
  ctaLabel: string;
}

const STORY_STAGE_STEPS: StoryStageStep[] = [
  {
    stage: 1,
    stepTag: "Simpul 01 · Report",
    code: "01",
    title: "Tandai Peta & Radar Duplikat 400m",
    coords: "-6.9932, 110.4203",
    metric: "Cek Haversine 400m ✓",
    description:
      "Pin titik koordinat Semarang dan unggah bukti foto lapangan. Sistem menyaring laporan ganda sebelum menerbitkan tiket lacak resmi.",
    pills: ["Pin OpenStreetMap", "Foto Bukti", "Kode CVR-2027"],
    href: "/dashboard/reports/new",
    ctaLabel: "Kirim laporan baru",
  },
  {
    stage: 2,
    stepTag: "Simpul 02 · Triage",
    code: "02",
    title: "Pilah Jalur Aksi Tercepat",
    coords: "Triage Engine + Moderator",
    metric: "3 Jalur Penanganan",
    description:
      "Smart Triage memetakan apakah masalah cukup diselesaikan komunitas warga, kolaborasi lintas pihak, atau eskalasi teknis ke dinas terkait.",
    pills: ["Komunitas", "Kolaborasi", "Instansi"],
    href: "/issues",
    ctaLabel: "Buka daftar isu",
  },
  {
    stage: 3,
    stepTag: "Simpul 03 · Action",
    code: "03",
    title: "Mobilisasi Relawan & Kampus",
    coords: "CIVORA Action Network",
    metric: "Kuota & Jam Kontribusi",
    description:
      "Komunitas terverifikasi membuka aksi lapangan berkuota, mencatat kehadiran relawan, dan menggerakkan warga sekitar titik masalah.",
    pills: ["Pendaftaran Relawan", "Presensi", "Jam Sosial"],
    href: "/community",
    ctaLabel: "Lihat aksi aktif",
  },
  {
    stage: 4,
    stepTag: "Simpul 04 · Audit",
    code: "04",
    title: "Bukti Slider Before / After",
    coords: "Log Audit Append-Only",
    metric: "Terbuka Diaudit Publik",
    description:
      "Setiap penyelesaian wajib melampirkan perbandingan visual Sebelum & Sesudah serta tercatat permanen di analitik kota yang siap diekspor CSV.",
    pills: ["Slider Visual", "Timeline Permanen", "CSV UTF-8"],
    href: "/transparency",
    ctaLabel: "Periksa bukti lapangan",
  },
];

const TELEMETRY_TICKER_ITEMS = [
  "DETEKSI DUPLIKAT RADIUS 400M",
  "SMART TRIAGE HUMAN-IN-THE-LOOP",
  "MOBILISASI KOMUNITAS & KAMPUS",
  "SLIDER BUKTI BEFORE / AFTER",
  "TIMELINE AUDIT APPEND-ONLY",
  "EKSPOR ANALITIK CSV UTF-8",
];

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
    dampak:
      "Laporan tidak hilang di kotak hitam—setiap pembaruan status tercatat dalam log audit permanen.",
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
    dampak:
      "Masalah lingkungan yang bisa diselesaikan bersama langsung bergerak tanpa menunggu antrean panjang.",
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
    dampak:
      "Aspirasi warga terdokumentasi rapi sehingga mudah dijadikan bahan musyawarah & program kerja.",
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
    dampak:
      "Mengurangi kebingungan warga soal prosedur layanan dan menekan kesalahan berkas di loket.",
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
    dampak:
      "Membangun kembali kepercayaan publik lewat bukti lapangan yang nyata, bukan sekadar klaim selesai.",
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
    dampak:
      "Membantu pengambil keputusan dan kampus memetakan prioritas wilayah berbasis data riil.",
    previewBadge: "/transparency · Data Insight",
  },
];

const WAYPOINTS = [
  { id: "hero", label: "Beranda 3D" },
  { id: "siklus-3d", label: "Siklus 3D" },
  { id: "peran", label: "Untuk Siapa" },
  { id: "perbandingan", label: "Kenapa CIVORA" },
  { id: "modul", label: "6 Modul" },
  { id: "peta-live", label: "Peta Live" },
  { id: "bukti", label: "Bukti Aksi" },
];

export default function HomePage() {
  const lenis = useLenis();
  const reducedMotion = useReducedMotion();

  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [reports, setReports] = useState<Report[]>([]);
  const [actionItems, setActionItems] = useState<ActionNetworkItem[]>([]);
  const [impactShowcase, setImpactShowcase] = useState<TransparencyFeed["impact_showcase"]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");

  // Interactive 3D Hero Camera Preset (0 = City Overview, 1..4 = Civic Nodes)
  const [heroStage, setHeroStage] = useState<number>(0);

  // GSAP ScrollTrigger Pinned 3D Walkthrough State & High-Frequency Refs
  const storySectionRef = useRef<HTMLElement | null>(null);
  const storyProgressRef = useRef<number>(0);
  const storyScrubBarRef = useRef<HTMLDivElement | null>(null);
  const storyTriggerRef = useRef<ScrollTrigger | null>(null);
  const storyStageIdxRef = useRef<number>(0);
  const [storyStageIdx, setStoryStageIdx] = useState<number>(0);

  // Kinetic Marquee & Comparison Parallax Refs
  const tickerBandRef = useRef<HTMLDivElement | null>(null);
  const tickerTrackRef = useRef<HTMLDivElement | null>(null);
  const compareSectionRef = useRef<HTMLElement | null>(null);
  const compareLeftRef = useRef<HTMLDivElement | null>(null);
  const compareRightRef = useRef<HTMLDivElement | null>(null);

  // Interactive Role & Module Explorers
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

  // GSAP ScrollTrigger Choreography (Pinned 3D Story + Kinetic Ticker + Opposing Card Parallax)
  useEffect(() => {
    if (typeof window === "undefined") return;
    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();

    // 1. Desktop (>= 1024px) with full motion: Pin & scrub the 3D Semarang Walkthrough
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      if (storySectionRef.current) {
        const st = ScrollTrigger.create({
          trigger: storySectionRef.current,
          start: "top top+=68",
          end: "+=230%",
          pin: true,
          scrub: 0.5,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress;
            storyProgressRef.current = p;
            if (storyScrubBarRef.current) {
              storyScrubBarRef.current.style.transform = `scaleX(${Math.max(0.06, p).toFixed(4)})`;
            }
            const nextIdx = Math.min(3, Math.max(0, Math.floor(p * 3.999)));
            if (nextIdx !== storyStageIdxRef.current) {
              storyStageIdxRef.current = nextIdx;
              setStoryStageIdx(nextIdx);
            }
          },
        });
        storyTriggerRef.current = st;
      }

      // Opposing depth parallax on Comparison Diptych cards
      if (compareSectionRef.current && compareLeftRef.current && compareRightRef.current) {
        gsap.fromTo(
          compareLeftRef.current,
          { y: 20 },
          {
            y: -14,
            ease: "none",
            scrollTrigger: {
              trigger: compareSectionRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.6,
            },
          }
        );
        gsap.fromTo(
          compareRightRef.current,
          { y: -14 },
          {
            y: 20,
            ease: "none",
            scrollTrigger: {
              trigger: compareSectionRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.6,
            },
          }
        );
      }

      return () => {
        storyTriggerRef.current = null;
      };
    });

    // 2. All viewports with full motion: Horizontal scrubbed kinetic telemetry ribbon
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      if (tickerBandRef.current && tickerTrackRef.current) {
        gsap.fromTo(
          tickerTrackRef.current,
          { xPercent: 0 },
          {
            xPercent: -18,
            ease: "none",
            scrollTrigger: {
              trigger: tickerBandRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.5,
            },
          }
        );
      }
    });

    const refreshTimer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 350);

    return () => {
      window.clearTimeout(refreshTimer);
      storyTriggerRef.current = null;
      mm.revert();
    };
  }, []);

  const scrollToAnchor = useCallback(
    (selector: string) => {
      if (lenis) {
        lenis.scrollTo(selector, { offset: -68, duration: 0.9 });
      } else {
        const el = document.querySelector(selector);
        el?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
      }
    },
    [lenis, reducedMotion]
  );

  const jumpToStoryStage = useCallback(
    (stageOneBased: number) => {
      const clampedStage = Math.min(4, Math.max(1, stageOneBased || 1));
      const targetIdx = clampedStage - 1;
      const ratio = targetIdx / 3;

      const st = storyTriggerRef.current;
      if (st && typeof window !== "undefined" && window.innerWidth >= 1024 && !reducedMotion) {
        const targetScroll = st.start + (st.end - st.start) * (ratio === 0 ? 0.01 : ratio);
        if (lenis) {
          lenis.scrollTo(targetScroll, { duration: 0.75 });
        } else {
          window.scrollTo({ top: targetScroll, behavior: "smooth" });
        }
        return;
      }

      // Mobile / tablet or reduced-motion: smoothly tween 3D camera progress directly
      storyStageIdxRef.current = targetIdx;
      setStoryStageIdx(targetIdx);
      if (storyScrubBarRef.current) {
        storyScrubBarRef.current.style.transform = `scaleX(${Math.max(0.08, (targetIdx + 1) / 4).toFixed(3)})`;
      }
      if (reducedMotion) {
        storyProgressRef.current = ratio;
      } else {
        gsap.to(storyProgressRef, {
          current: ratio,
          duration: 0.65,
          ease: "power3.out",
        });
      }
    },
    [lenis, reducedMotion]
  );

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

  const liveThreePins = reports.map((r) => ({
    id: r.id,
    tracking_code: r.tracking_code,
    latitude: r.latitude,
    longitude: r.longitude,
    status: r.status,
  }));

  const liveThreeMetrics = overview
    ? {
        totalReports: overview.kpis.total_reports,
        verifiedReports: overview.kpis.verified_reports,
        actionQueueCount: actionItems.length,
        volunteerHours: Math.round(overview.kpis.total_volunteer_hours),
        resolvedReports: overview.kpis.resolved_reports,
      }
    : null;

  const activeHeroPreset =
    HERO_CAMERA_PRESETS.find((p) => p.stage === heroStage) || HERO_CAMERA_PRESETS[0];
  const activeRole = ROLE_SCENARIOS[activeRoleIdx];
  const activeModule = ECOSYSTEM_MODULES[activeModuleIdx];
  const ActiveModuleIcon = activeModule.icon;

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F1]">
      <ScrollProgressRail waypoints={WAYPOINTS} />
      <PublicNavbar heroDark />

      <main id="main-content" className="flex-1">
        {/* ============================================================
            SECTION 1: INTERACTIVE THREE.JS 3D DARK FOREST HERO STAGE
           ============================================================ */}
        <section
          id="hero"
          className="hero-forest-grid relative text-[#F3F6F2] overflow-x-clip"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-14 sm:pb-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-9 items-center">
              {/* Left: Editorial Display Typography + Spring Micro-Interactions + Live KPIs */}
              <motion.div
                initial={reducedMotion ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-6 space-y-6"
              >
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="inline-flex items-center gap-2 rounded-full bg-[#193830] border border-white/15 px-3.5 py-1.5 text-xs font-semibold text-[#F3F6F2]">
                    <span className="relative flex h-2.5 w-2.5">
                      <span className="civic-beacon-ring absolute inline-flex h-full w-full rounded-full bg-[#D6EE30]" />
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#D6EE30]" />
                    </span>
                    <span className="font-mono-tech uppercase tracking-wider text-[11px] text-[#D6EE30]">
                      Pilot Kota Semarang · Techcomfest 2027
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0A0F0D]/70 border border-[#D6EE30]/35 px-3 py-1.5 font-mono-tech text-[11px] font-bold text-[#F3F6F2]">
                    <Box className="w-3.5 h-3.5 text-[#D6EE30]" aria-hidden="true" />
                    WebGL 3D Interaktif
                  </span>
                </div>

                <h1 className="font-display font-extrabold text-[2.45rem] sm:text-[3.4rem] lg:text-[3.85rem] leading-[1.05] tracking-[-0.03em] text-[#F3F6F2]">
                  Dari laporan warga sampai{" "}
                  <HighlightMarker immediate rotate={-1.4} delay={0.1}>
                    aksi nyata
                  </HighlightMarker>{" "}
                  di lapangan.
                </h1>

                <p className="text-base sm:text-lg text-[#B4C7BE] leading-relaxed max-w-xl">
                  Bukan sekadar kotak aduan satu arah. Di CIVORA, setiap laporan berpeta terhubung
                  ke radar duplikat 400m, komunitas relawan, mitra instansi, hingga bukti foto
                  Before/After yang bisa diaudit publik.
                </p>

                <div className="flex flex-wrap items-center gap-3.5 pt-1">
                  <MagneticWrap strength={0.22}>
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
                  </MagneticWrap>

                  <MagneticWrap strength={0.18}>
                    <button
                      type="button"
                      onClick={() => scrollToAnchor("#siklus-3d")}
                      className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-white/25 bg-[#193830]/90 hover:border-[#D6EE30] hover:text-[#D6EE30] px-5 min-h-12 text-xs sm:text-sm font-bold text-[#F3F6F2] transition-colors"
                    >
                      <span>Tur Siklus 3D</span>
                      <ArrowDown className="w-4 h-4 text-[#D6EE30]" aria-hidden="true" />
                    </button>
                  </MagneticWrap>

                  <Link
                    href="/login"
                    className="civic-studio-link gap-1.5 min-h-10 text-xs sm:text-sm font-bold text-[#F3F6F2] hover:text-[#D6EE30] px-1"
                  >
                    Akun demo 1-klik
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>

                {/* Live Go API Telemetry Proof Strip */}
                <div className="pt-6 mt-1 border-t border-white/12 grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div>
                    <div className="font-display text-2xl sm:text-3xl font-extrabold text-[#D6EE30] tabular-nums">
                      <CountUpValue value={overview?.kpis.verified_reports ?? 0} />
                    </div>
                    <div className="text-xs text-[#B4C7BE] mt-0.5">Laporan Terverifikasi</div>
                  </div>
                  <div>
                    <div className="font-display text-2xl sm:text-3xl font-extrabold text-[#F3F6F2] tabular-nums">
                      <CountUpValue
                        value={overview?.kpis.resolution_rate_percent ?? 0}
                        decimals={1}
                        suffix="%"
                      />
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
                      <CountUpValue
                        value={overview?.kpis.total_volunteer_hours ?? 0}
                        suffix="j"
                      />
                    </div>
                    <div className="text-xs text-[#B4C7BE] mt-0.5">Jam Relawan Aktif</div>
                  </div>
                </div>
              </motion.div>

              {/* Right: Interactive Three.js 3D Semarang Civic Diorama + Camera Preset HUD */}
              <motion.div
                initial={reducedMotion ? false : { opacity: 0, scale: 0.97, y: 16 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-6 space-y-3.5"
              >
                <CivicThreeScene
                  activeStage={heroStage}
                  onSelectStage={setHeroStage}
                  liveReports={liveThreePins}
                  liveMetrics={liveThreeMetrics}
                  variant="hero"
                  className="h-[360px] sm:h-[430px]"
                />

                {/* Camera Preset Selector Bar with Framer Motion layoutId spring pill */}
                <div
                  role="tablist"
                  aria-label="Fokus kamera panggung 3D Semarang"
                  className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5"
                >
                  {HERO_CAMERA_PRESETS.map((preset) => {
                    const active = heroStage === preset.stage;
                    return (
                      <button
                        key={preset.stage}
                        role="tab"
                        type="button"
                        aria-selected={active}
                        onClick={() => setHeroStage(preset.stage)}
                        className={`relative rounded-full px-3 py-1.5 text-xs font-extrabold border-2 border-[#0A0F0D] whitespace-nowrap transition-colors shrink-0 ${
                          active
                            ? "text-[#0A0F0D]"
                            : "bg-[#17362D] text-[#E3ECE6] hover:border-[#D6EE30]"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="hero-3d-cam-pill"
                            transition={{ type: "spring", stiffness: 380, damping: 28 }}
                            className="absolute inset-0 rounded-full bg-[#D6EE30] shadow-[2px_2px_0px_#040D0A]"
                          />
                        )}
                        <span className="relative z-10 inline-flex items-center gap-1.5">
                          <span className="font-mono-tech text-[10px] opacity-80">
                            {preset.code}
                          </span>
                          <span>{preset.shortLabel}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Focused 3D Node Telemetry Readout Card */}
                <div className="rounded-2xl border-2 border-[#0A0F0D] bg-[#15322A]/95 shadow-[4px_4px_0px_#040D0A] p-4">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeHeroPreset.stage}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.18 }}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2 font-mono-tech text-[11px] font-bold text-[#D6EE30]">
                          <Compass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span className="truncate">{activeHeroPreset.meta}</span>
                        </div>
                        <div className="font-display font-extrabold text-sm sm:text-base text-[#F3F6F2]">
                          {activeHeroPreset.title}
                        </div>
                        <p className="text-xs text-[#B4C7BE] leading-relaxed">
                          {activeHeroPreset.summary}
                        </p>
                      </div>

                      {activeHeroPreset.href.startsWith("#") ? (
                        <button
                          type="button"
                          onClick={() => scrollToAnchor(activeHeroPreset.href)}
                          className="tactile-pill-sm shrink-0 self-start sm:self-center inline-flex items-center gap-1.5 rounded-full bg-[#D6EE30] text-[#0A0F0D] px-3.5 py-2 text-xs font-extrabold whitespace-nowrap"
                        >
                          <span>{activeHeroPreset.cta}</span>
                          <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      ) : (
                        <Link
                          href={activeHeroPreset.href}
                          className="tactile-pill-sm shrink-0 self-start sm:self-center inline-flex items-center gap-1.5 rounded-full bg-[#D6EE30] text-[#0A0F0D] px-3.5 py-2 text-xs font-extrabold whitespace-nowrap"
                        >
                          <span>{activeHeroPreset.cta}</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div className="flex justify-center sm:justify-end pt-0.5">
                  <HandwrittenNote tone="dark" arrow="up-left">
                    geser panggung 3D atau klik tiap simpul distrik
                  </HandwrittenNote>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* ============================================================
            KINETIC SCROLL-SCRUBBED TELEMETRY RIBBON (GSAP ScrollTrigger)
           ============================================================ */}
        <div
          ref={tickerBandRef}
          aria-label="Kapabilitas arsitektur CIVORA"
          className="bg-[#D6EE30] text-[#0A0F0D] border-y-2 border-[#0A0F0D] py-3 overflow-hidden select-none"
        >
          <div
            ref={tickerTrackRef}
            className="flex items-center gap-6 whitespace-nowrap w-max will-change-transform px-4"
          >
            {[...TELEMETRY_TICKER_ITEMS, ...TELEMETRY_TICKER_ITEMS, ...TELEMETRY_TICKER_ITEMS].map(
              (item, idx) => (
                <span
                  key={`${item}-${idx}`}
                  className="inline-flex items-center gap-6 font-mono-tech text-xs sm:text-[13px] font-extrabold tracking-wider text-[#0A0F0D]"
                >
                  <span>{item}</span>
                  <span
                    aria-hidden="true"
                    className="inline-block w-2 h-2 rounded-full bg-[#112822]"
                  />
                </span>
              )
            )}
          </div>
        </div>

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
            SECTION 2: PINNED GSAP SCROLLTRIGGER 3D WALKTHROUGH (#siklus-3d)
           ============================================================ */}
        <section
          id="siklus-3d"
          ref={storySectionRef}
          className="paper-editorial-grid border-b-2 border-[#0A0F0D]/12 py-12 sm:py-14 lg:py-8"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            {/* Compact Header Bar + Live Scrub Stage Indicator */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div className="space-y-1.5 max-w-2xl">
                <HandwrittenNote>scroll pelan — kamera 3D otomatis terbang antar simpul</HandwrittenNote>
                <h2 className="font-display font-extrabold text-2xl sm:text-4xl lg:text-[2.45rem] leading-[1.08] text-[#0A0F0D]">
                  Satu siklus tertutup dari pin warga ke{" "}
                  <HighlightMarker rotate={-1}>bukti audit 3D</HighlightMarker>.
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-end">
                <span className="inline-flex items-center gap-2 rounded-full bg-[#112822] text-[#D6EE30] border-2 border-[#0A0F0D] shadow-[3px_3px_0px_#0A0F0D] px-4 py-1.5 font-mono-tech text-xs font-extrabold">
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    SIMPUL 0{storyStageIdx + 1} / 04 · {STORY_STAGE_STEPS[storyStageIdx].code}
                  </span>
                </span>
              </div>
            </div>

            {/* Pinned 12-Col Split: Left 3D Scrubbed Stage + Right 4 Interactive Civic Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-stretch">
              {/* Left: Scrubbed 3D Viewport + Continuous GSAP Progress Rail */}
              <div className="lg:col-span-6 flex flex-col justify-between gap-3">
                <CivicThreeScene
                  scrollProgressRef={storyProgressRef}
                  activeStage={storyStageIdx + 1}
                  onSelectStage={jumpToStoryStage}
                  liveReports={liveThreePins}
                  liveMetrics={liveThreeMetrics}
                  variant="story"
                  className="h-[340px] sm:h-[420px] lg:h-[455px]"
                />

                <div className="rounded-2xl bg-white border-2 border-[#0A0F0D] shadow-[3px_3px_0px_#0A0F0D] px-4 py-3 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-[#0A0F0D]">
                    <span className="truncate">
                      Fokus Kamera: {STORY_STAGE_STEPS[storyStageIdx].title}
                    </span>
                    <span className="font-mono-tech text-[11px] text-[#145C43] shrink-0">
                      {STORY_STAGE_STEPS[storyStageIdx].metric}
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-[#EAF0E7] border border-[#0A0F0D] overflow-hidden">
                    <div
                      ref={storyScrubBarRef}
                      className="h-full w-full origin-left bg-[#D6EE30] border-r border-[#0A0F0D] will-change-transform"
                      style={{ transform: "scaleX(0.25)" }}
                    />
                  </div>
                </div>
              </div>

              {/* Right: 4 Connected Civic Workflow Cards Synchronized with 3D ScrollTrigger */}
              <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {STORY_STAGE_STEPS.map((step, idx) => {
                  const isActive = idx === storyStageIdx;
                  return (
                    <motion.div
                      key={step.stage}
                      onClick={() => jumpToStoryStage(step.stage)}
                      animate={
                        reducedMotion
                          ? undefined
                          : {
                              y: isActive ? -4 : 0,
                              scale: isActive ? 1.015 : 1,
                            }
                      }
                      transition={{ type: "spring", stiffness: 360, damping: 26 }}
                      className={`cursor-pointer rounded-[1.25rem] border-2 border-[#0A0F0D] p-4 sm:p-5 flex flex-col justify-between gap-3 transition-colors ${
                        isActive
                          ? "bg-[#D6EE30] text-[#0A0F0D] shadow-[5px_5px_0px_#0A0F0D]"
                          : "bg-white text-[#0A0F0D] shadow-[3px_3px_0px_#0A0F0D] hover:bg-[#F8FAF6]"
                      }`}
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono-tech text-[10px] font-bold uppercase tracking-wider ${
                              isActive
                                ? "bg-[#0A0F0D] text-[#D6EE30]"
                                : "bg-[#112822] text-[#D6EE30]"
                            }`}
                          >
                            {step.stepTag}
                          </span>
                          {isActive && (
                            <span className="font-mono-tech text-[10px] font-extrabold rounded-full bg-white border border-[#0A0F0D] px-2 py-0.5 text-[#0A0F0D]">
                              AKTIF 3D
                            </span>
                          )}
                        </div>

                        <h3 className="font-display text-base sm:text-lg font-extrabold text-[#0A0F0D] leading-snug">
                          {step.title}
                        </h3>

                        <p
                          className={`text-xs leading-relaxed ${
                            isActive ? "text-[#0A0F0D]/90 font-medium" : "text-[#43544C]"
                          }`}
                        >
                          {step.description}
                        </p>

                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                          {step.pills.map((pill) => (
                            <span
                              key={pill}
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold border border-[#0A0F0D] ${
                                isActive
                                  ? "bg-white text-[#0A0F0D]"
                                  : "bg-[#F4F6F1] text-[#0A0F0D]"
                              }`}
                            >
                              {pill}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="pt-1 flex items-center justify-between gap-2">
                        <span className="font-mono-tech text-[10px] font-bold text-[#145C43] truncate">
                          {step.coords}
                        </span>
                        <Link
                          href={step.href}
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#112822] text-[#F3F6F2] hover:bg-[#193830] px-3 py-1.5 text-[11px] font-bold transition-colors shrink-0"
                        >
                          <span>{step.ctaLabel}</span>
                          <ArrowRight className="w-3 h-3 text-[#D6EE30]" aria-hidden="true" />
                        </Link>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            SECTION 3: INTERACTIVE ROLE SCENARIO SWITCHER (Framer Motion)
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
              {/* Tactile Persona Pill Tabs with Shared Framer Motion Spring Pill */}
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
                      className={`relative rounded-full px-4.5 py-2.5 text-xs sm:text-sm font-bold border-2 border-[#0A0F0D] transition-colors ${
                        active ? "text-[#D6EE30]" : "bg-white text-[#0A0F0D] hover:bg-[#EAF0E7]"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="role-scenario-pill"
                          transition={{ type: "spring", stiffness: 380, damping: 28 }}
                          className="absolute inset-0 rounded-full bg-[#112822] shadow-[3px_3px_0px_#0A0F0D]"
                        />
                      )}
                      <span className="relative z-10">{role.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* 3D Perspective Tilt Framed Scenario Window */}
              <PerspectiveTiltCard maxDeg={3.5}>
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
                        <div className="rounded-2xl bg-[#F4F6F1] border-2 border-[#0A0F0D]/15 p-4 space-y-1">
                          <div className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-[#4F6259]">
                            01 · {activeRole.beforeTitle}
                          </div>
                          <p className="text-sm text-[#43544C] leading-relaxed italic">
                            {activeRole.beforeText}
                          </p>
                        </div>

                        <div className="rounded-2xl bg-[#EEF7E0] border-2 border-[#0A0F0D] p-4 space-y-1 shadow-[3px_3px_0px_#0A0F0D]">
                          <div className="font-mono-tech text-[11px] font-extrabold uppercase tracking-wider text-[#145C43]">
                            02 · {activeRole.actionTitle}
                          </div>
                          <p className="text-sm font-medium text-[#0A0F0D] leading-relaxed">
                            {activeRole.actionText}
                          </p>
                        </div>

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
              </PerspectiveTiltCard>
            </div>
          </div>
        </section>

        {/* ============================================================
            SECTION 4: HIGH-CONTRAST COMPARISON DIPTYCH (ScrollTrigger Parallax)
           ============================================================ */}
        <section
          id="perbandingan"
          ref={compareSectionRef}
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
              <div ref={compareLeftRef}>
                <TactileReveal delay={0.05} className="h-full">
                  <div className="tactile-card p-6 sm:p-8 h-full flex flex-col justify-between space-y-6">
                    <div className="space-y-4">
                      <span className="inline-flex items-center rounded-full bg-[#EAF0E7] border-2 border-[#0A0F0D] px-3.5 py-1 font-mono-tech text-xs font-bold uppercase tracking-wider text-[#0A0F0D]">
                        Portal Aduan Konvensional
                      </span>
                      <h3 className="font-display text-2xl sm:text-[1.75rem] font-extrabold text-[#0A0F0D] leading-snug">
                        Satu arah. Kirim tiket, lalu warga menunggu tanpa kepastian.
                      </h3>
                      <div className="rounded-2xl bg-[#F4F6F1] border-2 border-[#0A0F0D]/15 p-4 text-sm text-[#43544C] italic">
                        &ldquo;Laporan #4821 diterima. Status: Diproses — diperbarui 3 bulan lalu
                        tanpa foto lapangan atau kejelasan tindak lanjut.&rdquo;
                      </div>
                    </div>

                    <ul className="space-y-3 pt-2 border-t-2 border-[#0A0F0D]/10 text-sm text-[#43544C]">
                      <li className="flex items-start gap-2.5">
                        <span className="mt-0.5 w-5 h-5 rounded-full bg-[#FBECEC] border border-[#B82D2D] text-[#B82D2D] flex items-center justify-center shrink-0">
                          <X className="w-3 h-3" aria-hidden="true" />
                        </span>
                        <span>
                          Laporan duplikat menumpuk di area yang sama tanpa deteksi koordinat.
                        </span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <span className="mt-0.5 w-5 h-5 rounded-full bg-[#FBECEC] border border-[#B82D2D] text-[#B82D2D] flex items-center justify-center shrink-0">
                          <X className="w-3 h-3" aria-hidden="true" />
                        </span>
                        <span>
                          Komunitas dan kampus lokal tidak punya jalur resmi untuk ikut membantu.
                        </span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <span className="mt-0.5 w-5 h-5 rounded-full bg-[#FBECEC] border border-[#B82D2D] text-[#B82D2D] flex items-center justify-center shrink-0">
                          <X className="w-3 h-3" aria-hidden="true" />
                        </span>
                        <span>
                          Status ditutup sepihak tanpa bukti perbandingan foto Before/After.
                        </span>
                      </li>
                    </ul>
                  </div>
                </TactileReveal>
              </div>

              {/* Right: Electric Lime Card — CIVORA Action Network */}
              <div ref={compareRightRef}>
                <TactileReveal delay={0.12} className="h-full">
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
                        drainase. Foto Before/After terbit dan log audit terbuka untuk semua
                        warga.&rdquo;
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
                          <span>
                            Organisasi terverifikasi bisa mengubah isu jadi aksi relawan resmi.
                          </span>
                        </li>
                        <li className="flex items-start gap-2.5">
                          <span className="mt-0.5 w-5 h-5 rounded-full bg-[#112822] text-[#D6EE30] flex items-center justify-center shrink-0">
                            <Check className="w-3 h-3" aria-hidden="true" />
                          </span>
                          <span>Slider perbandingan Before/After + riwayat audit append-only.</span>
                        </li>
                      </ul>

                      <MagneticWrap strength={0.18}>
                        <Link
                          href="/community"
                          className="tactile-btn inline-flex items-center gap-2 rounded-full bg-[#112822] text-[#F3F6F2] hover:bg-[#193830] px-5 py-2.5 text-xs sm:text-sm font-bold"
                        >
                          <span>Buka CIVORA Action Network</span>
                          <ArrowRight className="w-4 h-4 text-[#D6EE30]" aria-hidden="true" />
                        </Link>
                      </MagneticWrap>
                    </div>
                  </div>
                </TactileReveal>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            SECTION 5: INTERACTIVE SPLIT 6-MODULE EXPLORER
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
            {/* Left Sticky 3D Perspective Preview Window */}
            <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-5">
              <PerspectiveTiltCard maxDeg={3.5}>
                <div className="tactile-card overflow-hidden">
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

                    {/* 3 Interactive Mini Tabs with Framer Motion layoutId spring pill */}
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
                            className={`relative rounded-full px-3.5 py-1.5 text-xs font-bold border-2 border-[#0A0F0D] transition-colors ${
                              active ? "text-[#0A0F0D]" : "bg-[#F4F6F1] text-[#43544C] hover:bg-white"
                            }`}
                          >
                            {active && (
                              <motion.span
                                layoutId="module-preview-pill"
                                transition={{ type: "spring", stiffness: 380, damping: 28 }}
                                className="absolute inset-0 rounded-full bg-[#D6EE30] shadow-[2px_2px_0px_#0A0F0D]"
                              />
                            )}
                            <span className="relative z-10">{tab.label}</span>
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
              </PerspectiveTiltCard>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <MagneticWrap strength={0.2}>
                  <Link
                    href={activeModule.href}
                    className="tactile-btn inline-flex items-center gap-2 rounded-full bg-[#D6EE30] text-[#0A0F0D] hover:bg-[#C5DE1E] px-5 py-2.5 text-sm font-extrabold"
                  >
                    <span>{activeModule.ctaLabel}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </MagneticWrap>
                <HandwrittenNote arrow="up-left">
                  langsung aktif, tanpa mock palsu
                </HandwrittenNote>
              </div>
            </div>

            {/* Right Vertical Numbered Circle Stepper (01–06) */}
            <div className="lg:col-span-6 space-y-5">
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
                    animate={{
                      width: `${((activeModuleIdx + 1) / ECOSYSTEM_MODULES.length) * 100}%`,
                    }}
                    transition={{ type: "spring", stiffness: 280, damping: 28 }}
                  />
                </div>
              </div>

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
            SECTION 6: LIVE GEOSPATIAL MAP & ACTIVE DISPATCH FEED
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
                  Sebaran isu &amp; peluang aksi{" "}
                  <HighlightMarker rotate={-1}>real-time</HighlightMarker>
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
                      {actionItems.map((item, idx) => (
                        <motion.div
                          key={item.report.id}
                          initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true, amount: 0.2 }}
                          transition={{ duration: 0.3, delay: idx * 0.05 }}
                        >
                          <Link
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
                        </motion.div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            SECTION 7: VERIFIED BEFORE/AFTER SHOWCASE + CLOSING CTA
           ============================================================ */}
        <section
          id="bukti"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 space-y-16"
        >
          <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-2 max-w-2xl">
                <HandwrittenNote>geser slider buat lihat perubahannya</HandwrittenNote>
                <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#0A0F0D] leading-tight">
                  Bukti lapangan{" "}
                  <HighlightMarker rotate={-1}>Before / After</HighlightMarker> terverifikasi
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
                <MagneticWrap strength={0.22}>
                  <Link
                    href="/login"
                    className="tactile-btn inline-flex items-center justify-center gap-2 rounded-full bg-[#D6EE30] text-[#0A0F0D] hover:bg-[#C5DE1E] px-6 min-h-12 text-sm font-extrabold w-full"
                  >
                    <span>Masuk Akun Demo 1-Klik</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </MagneticWrap>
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
