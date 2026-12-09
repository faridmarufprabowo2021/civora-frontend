"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  PlusCircle,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { DashboardShell } from "@/components/civora/DashboardShell";
import { Button, EmptyState, SimulationBadge } from "@/components/ui/primitives";
import { Modal } from "@/components/ui/Modal";
import { TactileIconTile } from "@/components/ui/tactile-motion";
import { useAuth } from "@/components/providers/AuthProvider";
import { getRbacCapabilities } from "@/lib/rbac";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { Category, PublicService, Region } from "@/lib/types";

export default function DashboardServicesPage() {
  const { user, memberships } = useAuth();
  const rbac = getRbacCapabilities(user, memberships);

  const [services, setServices] = useState<PublicService[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [regions, setRegions] = useState<Region[]>([]);
  const [createOpen, setCreateOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [catId, setCatId] = useState("");
  const [regId, setRegId] = useState("");
  const [name, setName] = useState("");
  const [agencyName, setAgencyName] = useState("");
  const [summary, setSummary] = useState("");
  const [reqs, setReqs] = useState("");
  const [procs, setProcs] = useState("");
  const [hours, setHours] = useState("Senin–Jumat 08.00–15.00 WIB");
  const [address, setAddress] = useState("");
  const [contact, setContact] = useState("");
  const [sourceName, setSourceName] = useState("");

  const loadAll = useCallback(async () => {
    apiFetch<PublicService[]>("/api/v1/services")
      .then((r) => setServices(r.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadAll();
    apiFetch<Category[]>("/api/v1/categories?scope=service")
      .then((r) => {
        setCategories(r.data);
        if (r.data[0]) setCatId(r.data[0].id);
      })
      .catch(() => {});
    apiFetch<Region[]>("/api/v1/regions")
      .then((r) => {
        setRegions(r.data);
        if (r.data[0]) setRegId(r.data[0].id);
      })
      .catch(() => {});
  }, [loadAll]);

  useEffect(() => {
    if (rbac.organizationName && !agencyName) {
      setAgencyName(rbac.organizationName);
    }
  }, [rbac.organizationName, agencyName]);

  if (!rbac.canPublishServices) {
    return (
      <DashboardShell
        badge="RBAC · Akses Terbatas"
        title="Kurasi Layanan"
        highlight="Publik"
        subtitle="Penambahan & validasi direktori CIVORA Service hanya tersedia bagi Mitra Instansi Terverifikasi dan Administrator."
      >
        <div className="tactile-card bg-white p-8 sm:p-10 text-center space-y-4">
          <div className="flex justify-center">
            <TactileIconTile bgClass="bg-[#FDA4AF]" size="lg">
              <ShieldAlert className="w-7 h-7" strokeWidth={2.4} aria-hidden="true" />
            </TactileIconTile>
          </div>
          <div className="space-y-1.5 max-w-lg mx-auto">
            <h2 className="font-display text-xl font-extrabold text-[#0A0F0D]">
              Akses Kurasi Layanan Dibatasi ({rbac.roleLabel})
            </h2>
            <p className="text-sm text-[#43544C] leading-relaxed">
              Peran Anda saat ini hanya dapat melihat panduan layanan publik di direktori terbuka.
              Hanya <strong>Mitra Instansi Terverifikasi</strong> atau <strong>Administrator</strong> yang
              berwenang menambahkan entri layanan resmi.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Link href="/services">
              <Button variant="primary" size="sm">
                Buka Direktori Layanan Publik
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button variant="outline" size="sm">
                Kembali ke Beranda
              </Button>
            </Link>
          </div>
        </div>
      </DashboardShell>
    );
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const reg = regions.find((r) => r.id === regId);
      const reqList = reqs
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);
      const procList = procs
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);

      await apiFetch("/api/v1/services", {
        method: "POST",
        body: JSON.stringify({
          category_id: catId,
          region_id: regId,
          name,
          agency_name: agencyName,
          summary,
          requirements_json: JSON.stringify(reqList),
          procedures_json: JSON.stringify(procList),
          operating_hours: hours,
          address_text: address,
          latitude: reg?.center_lat ?? -6.9932,
          longitude: reg?.center_lng ?? 110.4203,
          official_contact: contact,
          source_name: sourceName,
        }),
      });
      setCreateOpen(false);
      setName("");
      setSummary("");
      setReqs("");
      setProcs("");
      setAddress("");
      setContact("");
      setSourceName("");
      setNotice("Layanan publik tervalidasi berhasil ditambahkan ke direktori CIVORA Service.");
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan layanan publik");
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardShell
      badge="M4 · CIVORA Service"
      title="Kurasi Layanan"
      highlight="Publik"
      subtitle="Publikasikan dan validasi panduan layanan resmi Semarang lengkap dengan syarat, jam buka, dan sumber verifikasi."
      actions={
        <Button size="sm" variant="primary" onClick={() => setCreateOpen(true)}>
          <PlusCircle className="w-4 h-4" strokeWidth={2.4} aria-hidden="true" />
          Tambah Layanan Resmi
        </Button>
      }
    >
      {notice && (
        <div className="rounded-2xl border-2 border-[#0A0F0D] bg-[#EEF7E0] shadow-[3px_3px_0px_#0A0F0D] px-5 py-3 text-xs sm:text-sm font-bold text-[#0A0F0D] flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#145C43]" aria-hidden="true" />
            {notice}
          </span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-xs font-extrabold underline text-[#145C43]"
          >
            Tutup
          </button>
        </div>
      )}

      {services.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="w-5 h-5" />}
          title="Belum ada layanan tercatat"
          description="Tambahkan panduan layanan publik terverifikasi untuk membantu warga Semarang."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {services.map((svc) => (
            <article
              key={svc.id}
              className="rounded-[1.35rem] border-2 border-[#0A0F0D] bg-white shadow-[4px_4px_0px_#0A0F0D] p-5 space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#112822] text-[#D6EE30] px-2.5 py-0.5 text-[11px] font-extrabold">
                    {svc.category?.name || "Layanan"}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#EEF7E0] border border-[#0A0F0D]/30 px-2.5 py-0.5 text-[11px] font-bold text-[#145C43]">
                    <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                    Tervalidasi · {formatDate(svc.last_verified_at)}
                  </span>
                  <SimulationBadge isSimulated={svc.is_simulated} />
                </div>
                <div className="text-xs font-bold text-[#145C43]">{svc.agency_name}</div>
                <h2 className="font-display text-lg font-extrabold text-[#0A0F0D] leading-snug">
                  {svc.name}
                </h2>
                <p className="text-xs sm:text-sm text-[#43544C] leading-relaxed">{svc.summary}</p>
              </div>

              <div className="pt-3 border-t-2 border-[#0A0F0D]/10 space-y-1 text-xs text-[#4F6259]">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#145C43] shrink-0" aria-hidden="true" />
                  <span>{svc.operating_hours}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#145C43] shrink-0" aria-hidden="true" />
                  <span className="truncate">{svc.address_text}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-[#145C43] shrink-0" aria-hidden="true" />
                  <span>
                    {svc.official_contact} · Sumber: <strong>{svc.source_name}</strong>
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Tambah Layanan Publik Terverifikasi"
        subtitle="Wajib mencantumkan sumber resmi untuk menjaga akurasi informasi warga."
      >
        <form onSubmit={handleCreate} className="space-y-3.5">
          {error && (
            <div className="rounded-xl border-2 border-[#B82D2D] bg-[#FBECEC] px-3.5 py-2 text-xs font-bold text-[#B82D2D]">
              {error}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label htmlFor="svc-name" className="text-xs font-bold text-[#0A0F0D]">
                Nama Layanan
              </label>
              <input
                id="svc-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Layanan Pengurasan Drainase Darurat"
                className="w-full h-10 px-3.5 rounded-xl border-2 border-[#0A0F0D]/25 bg-[#F4F6F1] text-sm"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="svc-agency" className="text-xs font-bold text-[#0A0F0D]">
                Instansi Penyelenggara
              </label>
              <input
                id="svc-agency"
                type="text"
                required
                value={agencyName}
                onChange={(e) => setAgencyName(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl border-2 border-[#0A0F0D]/25 bg-[#F4F6F1] text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label htmlFor="svc-cat" className="text-xs font-bold text-[#0A0F0D]">
                Kategori Layanan
              </label>
              <select
                id="svc-cat"
                value={catId}
                onChange={(e) => setCatId(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border-2 border-[#0A0F0D]/25 bg-[#F4F6F1] text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label htmlFor="svc-reg" className="text-xs font-bold text-[#0A0F0D]">
                Wilayah
              </label>
              <select
                id="svc-reg"
                value={regId}
                onChange={(e) => setRegId(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border-2 border-[#0A0F0D]/25 bg-[#F4F6F1] text-sm"
              >
                {regions.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="svc-summary" className="text-xs font-bold text-[#0A0F0D]">
              Ringkasan Layanan
            </label>
            <textarea
              id="svc-summary"
              required
              rows={2}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Penjelasan singkat cakupan layanan untuk warga..."
              className="w-full p-3 rounded-xl border-2 border-[#0A0F0D]/25 bg-[#F4F6F1] text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label htmlFor="svc-reqs" className="text-xs font-bold text-[#0A0F0D]">
                Syarat (1 per baris)
              </label>
              <textarea
                id="svc-reqs"
                rows={2}
                value={reqs}
                onChange={(e) => setReqs(e.target.value)}
                placeholder={"KTP Kota Semarang\nFoto titik lokasi"}
                className="w-full p-3 rounded-xl border-2 border-[#0A0F0D]/25 bg-[#F4F6F1] text-xs"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="svc-procs" className="text-xs font-bold text-[#0A0F0D]">
                Prosedur (1 per baris)
              </label>
              <textarea
                id="svc-procs"
                rows={2}
                value={procs}
                onChange={(e) => setProcs(e.target.value)}
                placeholder={"Ajukan lewat loket/CIVORA\nTim survei dalam 1x24 jam"}
                className="w-full p-3 rounded-xl border-2 border-[#0A0F0D]/25 bg-[#F4F6F1] text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label htmlFor="svc-hours" className="text-xs font-bold text-[#0A0F0D]">
                Jam Operasional
              </label>
              <input
                id="svc-hours"
                type="text"
                value={hours}
                onChange={(e) => setHours(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl border-2 border-[#0A0F0D]/25 bg-[#F4F6F1] text-sm"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="svc-contact" className="text-xs font-bold text-[#0A0F0D]">
                Kontak Resmi
              </label>
              <input
                id="svc-contact"
                type="text"
                required
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="Call Center 112 / (024) ..."
                className="w-full h-10 px-3.5 rounded-xl border-2 border-[#0A0F0D]/25 bg-[#F4F6F1] text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label htmlFor="svc-addr" className="text-xs font-bold text-[#0A0F0D]">
                Alamat Loket / Posko
              </label>
              <input
                id="svc-addr"
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Jl. Pemuda No. 148, Semarang"
                className="w-full h-10 px-3.5 rounded-xl border-2 border-[#0A0F0D]/25 bg-[#F4F6F1] text-sm"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="svc-source" className="text-xs font-bold text-[#0A0F0D]">
                Sumber Verifikasi Resmi
              </label>
              <input
                id="svc-source"
                type="text"
                required
                value={sourceName}
                onChange={(e) => setSourceName(e.target.value)}
                placeholder="Portal Resmi Pemkot Semarang"
                className="w-full h-10 px-3.5 rounded-xl border-2 border-[#0A0F0D]/25 bg-[#F4F6F1] text-sm"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Menyimpan..." : "Publikasikan Layanan"}
            </Button>
          </div>
        </form>
      </Modal>
    </DashboardShell>
  );
}
