"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Camera,
  Check,
  Compass,
  FileText,
  MapPin,
  Sparkles,
  Trash2,
} from "lucide-react";
import { DashboardShell } from "@/components/civora/DashboardShell";
import { CivicMap } from "@/components/civora/CivicMap";
import { ActionabilityBadge, Button, KineticButton } from "@/components/ui/primitives";
import {
  FloatingSticker,
  HandwrittenNote,
  TactileIconTile,
} from "@/components/ui/tactile-motion";
import { apiFetch, uploadImage, withBasePath } from "@/lib/api";
import { ACTIONABILITY_LABELS, URGENCY_LABELS } from "@/lib/format";
import { Actionability, Category, Region, Report } from "@/lib/types";

interface TriageSuggestion {
  category_id: string;
  category_slug: string;
  category_name: string;
  urgency: string;
  actionability: Actionability;
  priority_score: number;
  matched_signals: string[];
  disclaimer: string;
}

interface DuplicateMatch {
  id: string;
  tracking_code: string;
  title: string;
  status: string;
  address_text: string;
  distance_meters: number;
  support_count: number;
}

export default function NewReportPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [regions, setRegions] = useState<Region[]>([]);

  const [categoryId, setCategoryId] = useState("");
  const [regionId, setRegionId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [urgency, setUrgency] = useState("medium");
  const [addressText, setAddressText] = useState("");
  const [pos, setPos] = useState({ lat: -7.0555, lng: 110.4401 });
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [mediaUrls, setMediaUrls] = useState<string[]>([]);
  const [duplicates, setDuplicates] = useState<DuplicateMatch[]>([]);

  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [triageLoading, setTriageLoading] = useState(false);
  const [triage, setTriage] = useState<TriageSuggestion | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<Category[]>("/api/v1/categories?scope=report")
      .then((r) => {
        setCategories(r.data);
        if (r.data[0]) setCategoryId(r.data[0].id);
      })
      .catch(() => {});
    apiFetch<Region[]>("/api/v1/regions")
      .then((r) => {
        setRegions(r.data);
        const district = r.data.find((x) => x.level === "district") || r.data[0];
        if (district) {
          setRegionId(district.id);
          setPos({ lat: district.center_lat, lng: district.center_lng });
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!categoryId) return;
    apiFetch<DuplicateMatch[]>(
      `/api/v1/reports/duplicates/check?lat=${pos.lat}&lng=${pos.lng}&category_id=${categoryId}`
    )
      .then((r) => setDuplicates(r.data))
      .catch(() => setDuplicates([]));
  }, [pos, categoryId]);

  const handleRegionChange = (rid: string) => {
    setRegionId(rid);
    const reg = regions.find((r) => r.id === rid);
    if (reg) {
      setPos({ lat: reg.center_lat, lng: reg.center_lng });
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const url = await uploadImage(file);
      setMediaUrls((prev) => [...prev.slice(0, 3), url]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengunggah foto");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await apiFetch<Report>("/api/v1/reports", {
        method: "POST",
        body: JSON.stringify({
          category_id: categoryId,
          region_id: regionId,
          title,
          description,
          urgency,
          latitude: pos.lat,
          longitude: pos.lng,
          address_text: addressText,
          is_anonymous: isAnonymous,
          media_urls: mediaUrls,
        }),
      });
      router.push(`/issues/${res.data.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengirim laporan");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSuggestTriage = async () => {
    if (title.trim().length < 3 && description.trim().length < 3) {
      setError("Isi judul atau deskripsi singkat terlebih dahulu untuk klasifikasi otomatis.");
      return;
    }
    setError(null);
    setTriageLoading(true);
    try {
      const res = await apiFetch<TriageSuggestion>("/api/v1/reports/triage/suggest", {
        method: "POST",
        body: JSON.stringify({ title, description }),
      });
      setTriage(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memproses rekomendasi triage");
    } finally {
      setTriageLoading(false);
    }
  };

  const applyTriage = () => {
    if (!triage) return;
    if (triage.category_id) setCategoryId(triage.category_id);
    if (triage.urgency) setUrgency(triage.urgency);
  };

  const stepOneReady = title.trim().length >= 5 && description.trim().length >= 10;
  const stepTwoReady = addressText.trim().length > 2;
  const stepThreeReady = mediaUrls.length > 0;
  const completedSteps = (stepOneReady ? 1 : 0) + (stepTwoReady ? 1 : 0) + (stepThreeReady ? 1 : 0);

  return (
    <DashboardShell
      badge="M1 · CIVORA Report"
      title="Buat Laporan"
      highlight="Baru"
      subtitle="Isi detail kondisi lapangan, tandai titik lokasi di peta, cek potensi duplikat 400m, lalu kirim."
    >
      {/* Live 3-Stage Tactile Dark Dotted Readiness Bar */}
      <div className="dark-dotted-pattern rounded-[1.35rem] border-2 border-[#0A0F0D] shadow-[4px_4px_0px_#0A0F0D] text-[#F3F6F2] px-5 sm:px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4 text-xs">
          {[
            { code: "01", label: "Detail Masalah", ready: stepOneReady },
            { code: "02", label: "Titik & Patokan", ready: stepTwoReady },
            { code: "03", label: "Foto Bukti", ready: stepThreeReady },
          ].map((st) => (
            <span
              key={st.code}
              className={`inline-flex items-center gap-2 transition-opacity ${
                st.ready ? "opacity-100 text-[#D6EE30] font-extrabold" : "opacity-80 text-[#B4C7BE] font-semibold"
              }`}
            >
              <span
                className={`w-6 h-6 rounded-full border-[1.5px] text-[10px] font-mono-tech font-extrabold inline-flex items-center justify-center ${
                  st.ready
                    ? "bg-[#D6EE30] text-[#0A0F0D] border-[#0A0F0D]"
                    : "bg-white/10 text-[#F3F6F2] border-white/25"
                }`}
              >
                {st.ready ? <Check className="w-3.5 h-3.5" strokeWidth={2.8} aria-hidden="true" /> : st.code}
              </span>
              {st.label}
            </span>
          ))}
        </div>

        <div className="md:w-52 space-y-1.5">
          <div className="flex justify-between font-mono-tech text-[11px] tabular-nums">
            <span className="text-[#B4C7BE]">Kelengkapan</span>
            <span className="font-extrabold text-[#D6EE30]">
              {Math.round((completedSteps / 3) * 100)}%
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {[stepOneReady, stepTwoReady, stepThreeReady].map((done, i) => (
              <div
                key={i}
                className={`h-2 rounded-full border border-[#0A0F0D] transition-colors duration-300 ${
                  done ? "bg-[#D6EE30]" : "bg-white/15"
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Main Tactile Form Sheet */}
        <div className="lg:col-span-7 tactile-card bg-white p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between gap-2 pb-3 border-b-2 border-[#0A0F0D]/10">
            <div className="flex items-center gap-2.5">
              <TactileIconTile bgClass="bg-[#7DD3FC]" size="sm">
                <FileText className="w-4 h-4" strokeWidth={2.4} aria-hidden="true" />
              </TactileIconTile>
              <h2 className="font-display text-lg font-extrabold text-[#0A0F0D]">
                Formulir Laporan Lapangan
              </h2>
            </div>
            <HandwrittenNote className="hidden sm:inline-flex text-lg">
              jelas &amp; singkat
            </HandwrittenNote>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-2xl border-2 border-[#B82D2D] bg-[#FBECEC] px-4 py-3 text-xs font-bold text-[#B82D2D]"
            >
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="rep-category" className="text-xs font-bold text-[#0A0F0D] block">
                Kategori Masalah
              </label>
              <select
                id="rep-category"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border-2 border-[#0A0F0D]/25 bg-[#F4F6F1] text-sm font-medium text-[#0A0F0D] focus:bg-white focus:border-[#0A0F0D]"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="rep-urgency" className="text-xs font-bold text-[#0A0F0D] block">
                Tingkat Urgensi
              </label>
              <select
                id="rep-urgency"
                value={urgency}
                onChange={(e) => setUrgency(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border-2 border-[#0A0F0D]/25 bg-[#F4F6F1] text-sm font-medium text-[#0A0F0D] focus:bg-white focus:border-[#0A0F0D]"
              >
                <option value="low">Rendah</option>
                <option value="medium">Sedang</option>
                <option value="high">Tinggi</option>
                <option value="critical">Kritis (Membahayakan Keselamatan)</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="rep-title" className="text-xs font-bold text-[#0A0F0D] block">
              Judul Laporan
            </label>
            <input
              id="rep-title"
              type="text"
              required
              minLength={5}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Saluran air RW 03 tersumbat sampah pasca hujan"
              className="w-full h-11 px-4 rounded-xl border-2 border-[#0A0F0D]/25 bg-[#F4F6F1] text-sm text-[#0A0F0D] focus:bg-white focus:border-[#0A0F0D]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="rep-desc" className="text-xs font-bold text-[#0A0F0D] block">
              Kondisi Lapangan
            </label>
            <textarea
              id="rep-desc"
              required
              minLength={10}
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ceritakan kondisi singkat dan dampaknya bagi warga sekitar..."
              className="w-full p-3.5 rounded-xl border-2 border-[#0A0F0D]/25 bg-[#F4F6F1] text-sm text-[#0A0F0D] focus:bg-white focus:border-[#0A0F0D] leading-relaxed"
            />
          </div>

          {/* Tactile Smart Triage Assist Box */}
          <div className="rounded-2xl border-2 border-[#0A0F0D] bg-[#EEF7E0] shadow-[3px_3px_0px_#0A0F0D] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-extrabold text-[#0A0F0D] flex items-center gap-2">
                <TactileIconTile bgClass="bg-[#D6EE30]" size="sm">
                  <Compass className="w-4 h-4" strokeWidth={2.4} aria-hidden="true" />
                </TactileIconTile>
                <span>Asisten Smart Triage</span>
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleSuggestTriage}
                disabled={triageLoading}
              >
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                {triageLoading ? "Menganalisis..." : "Deteksi Kategori & Urgensi"}
              </Button>
            </div>

            {triage ? (
              <div className="space-y-2.5 text-xs pt-1 border-t border-[#0A0F0D]/15">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-white border-[1.5px] border-[#0A0F0D] px-2.5 py-0.5 font-extrabold text-[#0A0F0D]">
                    {triage.category_name}
                  </span>
                  <span className="rounded-full bg-white border-[1.5px] border-[#0A0F0D] px-2.5 py-0.5 font-extrabold text-[#0A0F0D]">
                    Urgensi: {URGENCY_LABELS[triage.urgency] || triage.urgency}
                  </span>
                  <ActionabilityBadge actionability={triage.actionability} />
                  <span className="font-mono-tech rounded-full bg-[#112822] text-[#D6EE30] px-2.5 py-0.5 font-bold tabular-nums">
                    Skor {triage.priority_score}/100
                  </span>
                </div>
                <div className="text-[11px] text-[#43544C]">
                  {triage.matched_signals.join(", ")} · <em>{triage.disclaimer}</em>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <Button type="button" size="sm" variant="primary" onClick={applyTriage}>
                    Terapkan Saran
                  </Button>
                  <span className="text-[11px] text-[#4F6259]">
                    Jalur {ACTIONABILITY_LABELS[triage.actionability]} tetap ditinjau moderator.
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-xs text-[#43544C]">
                Isi judul &amp; kondisi lapangan lalu klik deteksi untuk saran kategori, urgensi, dan jalur aksi.
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="rep-region" className="text-xs font-bold text-[#0A0F0D] block">
                Wilayah / Kecamatan
              </label>
              <select
                id="rep-region"
                value={regionId}
                onChange={(e) => handleRegionChange(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border-2 border-[#0A0F0D]/25 bg-[#F4F6F1] text-sm font-medium text-[#0A0F0D] focus:bg-white focus:border-[#0A0F0D]"
              >
                {regions.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="rep-address" className="text-xs font-bold text-[#0A0F0D] block">
                Patokan Alamat
              </label>
              <input
                id="rep-address"
                type="text"
                required
                value={addressText}
                onChange={(e) => setAddressText(e.target.value)}
                placeholder="Nama jalan, RT/RW, atau patokan"
                className="w-full h-11 px-4 rounded-xl border-2 border-[#0A0F0D]/25 bg-[#F4F6F1] text-sm text-[#0A0F0D] focus:bg-white focus:border-[#0A0F0D]"
              />
            </div>
          </div>

          <div className="space-y-2.5">
            <span className="text-xs font-bold text-[#0A0F0D] block">
              Foto Dokumentasi (Maks. 4 file JPG/PNG/WEBP, 5MB)
            </span>
            <label className="tactile-pill-sm inline-flex items-center gap-2 rounded-full bg-[#F4F6F1] hover:bg-[#D6EE30] px-5 min-h-11 text-xs font-extrabold text-[#0A0F0D] cursor-pointer">
              <Camera className="w-4 h-4" strokeWidth={2.4} aria-hidden="true" />
              <span>{uploading ? "Mengunggah..." : "Unggah Foto Kondisi"}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileUpload}
                className="hidden"
                disabled={uploading || mediaUrls.length >= 4}
              />
            </label>
            {mediaUrls.length > 0 && (
              <div className="flex flex-wrap gap-3 pt-2">
                {mediaUrls.map((url, idx) => (
                  <div
                    key={url}
                    className="relative w-24 h-20 rounded-xl overflow-hidden border-2 border-[#0A0F0D] shadow-[2px_2px_0px_#0A0F0D]"
                  >
                    <img
                      src={withBasePath(url)}
                      alt="Preview dokumentasi"
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setMediaUrls((prev) => prev.filter((_, i) => i !== idx))}
                      className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-[#112822] text-[#D6EE30] border border-[#0A0F0D] flex items-center justify-center"
                      aria-label="Hapus foto"
                    >
                      <Trash2 className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Tactile Anonymous Switch */}
          <button
            type="button"
            role="switch"
            aria-checked={isAnonymous}
            onClick={() => setIsAnonymous((v) => !v)}
            className="inline-flex items-center gap-3 rounded-full border-2 border-[#0A0F0D] bg-[#F4F6F1] px-4 py-2 text-xs font-bold text-[#0A0F0D] hover:bg-white transition-colors"
          >
            <span
              className={`w-9 h-5 rounded-full border-[1.5px] border-[#0A0F0D] p-0.5 flex items-center transition-colors ${
                isAnonymous ? "bg-[#D6EE30] justify-end" : "bg-white justify-start"
              }`}
            >
              <span className="w-3.5 h-3.5 rounded-full bg-[#0A0F0D]" />
            </span>
            <span>Sembunyikan nama saya di tampilan publik (Anonim)</span>
          </button>

          <KineticButton
            type="submit"
            disabled={submitting}
            label={submitting ? "Mengirim Laporan..." : "Kirim Laporan ke CIVORA"}
            tone="primary"
            size="lg"
            className="w-full"
          />
        </div>

        {/* Right Sticky Dark Dotted Spatial Map Picker + 400m Duplicate Radar */}
        <aside className="lg:col-span-5 lg:sticky lg:top-8 space-y-5 relative">
          <FloatingSticker
            tone="lime"
            rotate={4}
            className="hidden sm:inline-flex absolute -top-3.5 right-4 z-20"
          >
            Radar duplikat 400m
          </FloatingSticker>

          <div className="dark-dotted-pattern rounded-[1.5rem] border-2 border-[#0A0F0D] shadow-[5px_5px_0px_#0A0F0D] text-[#F3F6F2] p-5 sm:p-6 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <h2 className="font-display text-sm font-extrabold text-[#F3F6F2] flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#D6EE30]" strokeWidth={2.4} aria-hidden="true" />
                Klik Peta Tentukan Titik
              </h2>
              <span className="font-mono-tech rounded-full bg-[#D6EE30] text-[#0A0F0D] border border-[#0A0F0D] px-3 py-0.5 text-[11px] font-extrabold tabular-nums">
                {pos.lat.toFixed(4)}, {pos.lng.toFixed(4)}
              </span>
            </div>

            <div className="rounded-2xl overflow-hidden bg-white">
              <CivicMap
                pickerMode
                selectedPos={pos}
                center={[pos.lat, pos.lng]}
                zoom={14}
                heightClass="h-[320px]"
                onPickLocation={(lat, lng) => setPos({ lat, lng })}
              />
            </div>

            <p className="text-xs text-[#B4C7BE]">
              Klik titik di peta untuk memindahkan pin koordinat laporan secara presisi.
            </p>
          </div>

          {duplicates.length > 0 && (
            <div className="rounded-[1.35rem] border-2 border-[#0A0F0D] shadow-[4px_4px_0px_#0A0F0D] bg-[#FDF4E4] p-5 space-y-3">
              <div className="flex items-start gap-2.5 text-xs font-extrabold text-[#8F5106]">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={2.4} aria-hidden="true" />
                <span>
                  Terdeteksi {duplicates.length} laporan serupa dalam radius 400m. Dukung laporan
                  yang sudah ada agar prioritas naik:
                </span>
              </div>
              <div className="space-y-2">
                {duplicates.map((d) => (
                  <Link
                    key={d.id}
                    href={`/issues/${d.id}`}
                    className="block rounded-xl bg-white border-2 border-[#0A0F0D]/20 hover:border-[#0A0F0D] p-3.5 transition-colors"
                  >
                    <div className="flex justify-between font-mono-tech text-[11px] font-bold text-[#145C43] tabular-nums">
                      <span>{d.tracking_code}</span>
                      <span>
                        ~{d.distance_meters}m · {d.support_count} dukungan
                      </span>
                    </div>
                    <div className="text-xs font-extrabold text-[#0A0F0D] mt-0.5">{d.title}</div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </aside>
      </form>
    </DashboardShell>
  );
}
