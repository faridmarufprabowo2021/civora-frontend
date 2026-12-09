"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Building2, CheckCircle2, GraduationCap, PlusCircle, ShieldCheck, Users, XCircle } from "lucide-react";
import { DashboardShell } from "@/components/civora/DashboardShell";
import { Button, SimulationBadge } from "@/components/ui/primitives";
import { Modal } from "@/components/ui/Modal";
import { TactileIconTile } from "@/components/ui/tactile-motion";
import { apiFetch } from "@/lib/api";
import { ORG_TYPE_LABELS } from "@/lib/format";
import { Organization, Region } from "@/lib/types";
import { useAuth } from "@/components/providers/AuthProvider";

export default function DashboardOrganizationsPage() {
  const { user, refreshSession } = useAuth();
  const [orgs, setOrgs] = useState<Organization[]>([]);
  const [regions, setRegions] = useState<Region[]>([]);
  const [typeFilter, setTypeFilter] = useState("");
  const [createOpen, setCreateOpen] = useState(false);

  const [name, setName] = useState("");
  const [type, setType] = useState<"community" | "educational" | "authority">("community");
  const [regionId, setRegionId] = useState("");
  const [description, setDescription] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [saving, setSaving] = useState(false);

  const loadAll = useCallback(async () => {
    apiFetch<Organization[]>("/api/v1/organizations")
      .then((r) => setOrgs(r.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadAll();
    apiFetch<Region[]>("/api/v1/regions")
      .then((r) => {
        setRegions(r.data);
        if (r.data[0]) setRegionId(r.data[0].id);
      })
      .catch(() => {});
  }, [loadAll]);

  const handleCreateOrg = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch("/api/v1/organizations", {
        method: "POST",
        body: JSON.stringify({
          name,
          type,
          region_id: regionId || null,
          description,
          contact_email: contactEmail,
        }),
      });
      setCreateOpen(false);
      setName("");
      setDescription("");
      setContactEmail("");
      await refreshSession();
      await loadAll();
    } finally {
      setSaving(false);
    }
  };

  const handleVerify = async (id: string, status: "verified" | "rejected") => {
    const note =
      status === "verified"
        ? "Diverifikasi oleh Administrator CIVORA."
        : "Dokumen kelengkapan organisasi belum memenuhi syarat.";
    await apiFetch(`/api/v1/organizations/${id}/verify`, {
      method: "PATCH",
      body: JSON.stringify({
        verification_status: status,
        verification_note: note,
      }),
    });
    await loadAll();
  };

  const visibleOrgs = typeFilter ? orgs.filter((o) => o.type === typeFilter) : orgs;

  const getTypeVisual = (orgType: string) => {
    if (orgType === "educational") return { bg: "bg-[#D8B4FE]", Icon: GraduationCap };
    if (orgType === "authority") return { bg: "bg-[#7DD3FC]", Icon: Building2 };
    return { bg: "bg-[#86EFAC]", Icon: Users };
  };

  return (
    <DashboardShell
      badge="Direktori Mitra"
      title="Organisasi &"
      highlight="Mitra"
      subtitle="Kelola profil komunitas, kampus, atau instansi mitra wilayah yang terverifikasi di CIVORA."
      actions={
        <Button size="sm" onClick={() => setCreateOpen(true)}>
          <PlusCircle className="w-4 h-4" strokeWidth={2.4} aria-hidden="true" />
          Daftarkan Organisasi
        </Button>
      }
    >
      <div
        role="tablist"
        aria-label="Filter tipe organisasi"
        className="inline-flex flex-wrap items-center rounded-full border-2 border-[#0A0F0D] bg-white p-1 gap-1 shadow-[2px_2px_0px_#0A0F0D]"
      >
        {[
          { value: "", label: `Semua ${orgs.length}` },
          { value: "community", label: "Komunitas" },
          { value: "educational", label: "Kampus & UKM" },
          { value: "authority", label: "Mitra Instansi" },
        ].map((tab) => {
          const active = typeFilter === tab.value;
          return (
            <button
              key={tab.label}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTypeFilter(tab.value)}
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

      <div className="space-y-4">
        {visibleOrgs.map((org) => {
          const { bg, Icon } = getTypeVisual(org.type);
          return (
            <div
              key={org.id}
              className="rounded-2xl border-2 border-[#0A0F0D] bg-white shadow-[3px_3px_0px_#0A0F0D] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:-translate-y-0.5 transition-all"
            >
              <div className="flex items-start gap-4 min-w-0">
                <TactileIconTile bgClass={bg} size="md">
                  <Icon className="w-5 h-5" strokeWidth={2.4} aria-hidden="true" />
                </TactileIconTile>

                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-extrabold text-[#145C43]">
                      {ORG_TYPE_LABELS[org.type] || org.type}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border border-[#0A0F0D] px-2.5 py-0.5 text-[11px] font-extrabold ${
                        org.verification_status === "verified"
                          ? "bg-[#112822] text-[#D6EE30]"
                          : org.verification_status === "rejected"
                          ? "bg-[#FBECEC] text-[#B82D2D]"
                          : "bg-[#D6EE30] text-[#0A0F0D]"
                      }`}
                    >
                      {org.verification_status === "verified" && (
                        <ShieldCheck className="w-3 h-3" aria-hidden="true" />
                      )}
                      {org.verification_status === "verified"
                        ? "Terverifikasi"
                        : org.verification_status === "rejected"
                        ? "Ditolak"
                        : "Menunggu Verifikasi"}
                    </span>
                    <SimulationBadge isSimulated={org.is_simulated} />
                  </div>

                  <h2 className="font-display text-lg font-extrabold text-[#0A0F0D]">{org.name}</h2>
                  <p className="text-xs sm:text-sm text-[#43544C] max-w-2xl leading-relaxed">
                    {org.description}
                  </p>
                  {org.verification_note && (
                    <div className="text-xs text-[#4F6259]">
                      Catatan verifikasi: {org.verification_note}
                    </div>
                  )}
                </div>
              </div>

              {user?.system_role === "admin" && org.verification_status === "pending" && (
                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => handleVerify(org.id, "verified")}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Setujui
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => handleVerify(org.id, "rejected")}
                  >
                    <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    Tolak
                  </Button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Ajukan Pendaftaran Organisasi"
        subtitle="Setelah disetujui Admin, akun Anda otomatis menjadi pengurus terverifikasi."
      >
        <form onSubmit={handleCreateOrg} className="space-y-4">
          <div className="space-y-1">
            <label htmlFor="org-name" className="text-xs font-bold text-[#0A0F0D]">
              Nama Organisasi
            </label>
            <input
              id="org-name"
              type="text"
              required
              minLength={3}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Komunitas Peduli Lingkungan Tembalang"
              className="w-full h-11 px-4 rounded-xl border-2 border-[#0A0F0D]/25 bg-[#F4F6F1] text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label htmlFor="org-type" className="text-xs font-bold text-[#0A0F0D]">
                Tipe Organisasi
              </label>
              <select
                id="org-type"
                value={type}
                onChange={(e) =>
                  setType(e.target.value as "community" | "educational" | "authority")
                }
                className="w-full h-11 px-4 rounded-xl border-2 border-[#0A0F0D]/25 bg-[#F4F6F1] text-sm"
              >
                <option value="community">Komunitas Warga / Sosial</option>
                <option value="educational">Institusi Pendidikan / UKM</option>
                <option value="authority">Instansi Mitra (Butuh Kemitraan)</option>
              </select>
            </div>
            <div className="space-y-1">
              <label htmlFor="org-reg" className="text-xs font-bold text-[#0A0F0D]">
                Wilayah Fokus
              </label>
              <select
                id="org-reg"
                value={regionId}
                onChange={(e) => setRegionId(e.target.value)}
                className="w-full h-11 px-4 rounded-xl border-2 border-[#0A0F0D]/25 bg-[#F4F6F1] text-sm"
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
            <label htmlFor="org-email" className="text-xs font-bold text-[#0A0F0D]">
              Email Kontak Resmi
            </label>
            <input
              id="org-email"
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              placeholder="kontak@komunitas.org"
              className="w-full h-11 px-4 rounded-xl border-2 border-[#0A0F0D]/25 bg-[#F4F6F1] text-sm"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="org-desc" className="text-xs font-bold text-[#0A0F0D]">
              Deskripsi &amp; Fokus Aksi
            </label>
            <textarea
              id="org-desc"
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-3.5 rounded-xl border-2 border-[#0A0F0D]/25 bg-[#F4F6F1] text-sm"
            />
          </div>
          <Button type="submit" className="w-full" disabled={saving}>
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            {saving ? "Mengirim Pengajuan..." : "Ajukan Verifikasi"}
          </Button>
        </form>
      </Modal>
    </DashboardShell>
  );
}
