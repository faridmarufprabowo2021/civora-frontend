"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Building2, CheckCircle2, GraduationCap, PlusCircle, ShieldCheck, UserPlus, Users, XCircle } from "lucide-react";
import { DashboardShell } from "@/components/civora/DashboardShell";
import { Button, SimulationBadge } from "@/components/ui/primitives";
import { Modal } from "@/components/ui/Modal";
import { TactileIconTile } from "@/components/ui/tactile-motion";
import { apiFetch } from "@/lib/api";
import { ORG_TYPE_LABELS } from "@/lib/format";
import { Organization, OrganizationMember, Region } from "@/lib/types";
import { useAuth } from "@/components/providers/AuthProvider";
import { getRbacCapabilities } from "@/lib/rbac";

export default function DashboardOrganizationsPage() {
  const { user, memberships, refreshSession } = useAuth();
  const rbac = getRbacCapabilities(user, memberships);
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

  const [memberOrg, setMemberOrg] = useState<Organization | null>(null);
  const [orgMembers, setOrgMembers] = useState<OrganizationMember[]>([]);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"coordinator" | "owner">("coordinator");
  const [inviteNotice, setInviteNotice] = useState<string | null>(null);
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [inviting, setInviting] = useState(false);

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

  const openMemberManager = async (org: Organization) => {
    setMemberOrg(org);
    setInviteEmail("");
    setInviteRole("coordinator");
    setInviteNotice(null);
    setInviteError(null);
    try {
      const res = await apiFetch<OrganizationMember[]>(`/api/v1/organizations/${org.id}/members`);
      setOrgMembers(res.data);
    } catch {
      setOrgMembers([]);
    }
  };

  const handleInviteMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberOrg) return;
    setInviting(true);
    setInviteError(null);
    setInviteNotice(null);
    try {
      await apiFetch(`/api/v1/organizations/${memberOrg.id}/members`, {
        method: "POST",
        body: JSON.stringify({ email: inviteEmail, member_role: inviteRole }),
      });
      setInviteEmail("");
      setInviteNotice("Pengurus baru berhasil ditambahkan dan notifikasi telah dikirim.");
      const res = await apiFetch<OrganizationMember[]>(`/api/v1/organizations/${memberOrg.id}/members`);
      setOrgMembers(res.data);
    } catch (err) {
      setInviteError(err instanceof Error ? err.message : "Gagal menambahkan pengurus");
    } finally {
      setInviting(false);
    }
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

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {(rbac.canVerifyOrganizations ||
                  memberships.some(
                    (m) => m.organization_id === org.id && m.member_role === "owner"
                  )) && (
                  <Button size="sm" variant="outline" onClick={() => openMemberManager(org)}>
                    <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                    Kelola Pengurus
                  </Button>
                )}

                {rbac.canVerifyOrganizations && org.verification_status === "pending" && (
                  <>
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
                  </>
                )}
              </div>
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

      <Modal
        open={Boolean(memberOrg)}
        onClose={() => setMemberOrg(null)}
        title={`Kelola Pengurus · ${memberOrg?.name || ""}`}
        subtitle="Tambahkan koordinator atau pemilik baru menggunakan email akun yang sudah terdaftar di CIVORA."
      >
        <div className="space-y-4">
          {inviteError && (
            <div className="rounded-xl border-2 border-[#B82D2D] bg-[#FBECEC] px-3.5 py-2 text-xs font-bold text-[#B82D2D]">
              {inviteError}
            </div>
          )}
          {inviteNotice && (
            <div className="rounded-xl border-2 border-[#0A0F0D] bg-[#EEF7E0] px-3.5 py-2 text-xs font-bold text-[#0A0F0D]">
              {inviteNotice}
            </div>
          )}

          <form onSubmit={handleInviteMember} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <div className="sm:col-span-7 space-y-1">
                <label htmlFor="inv-email" className="text-xs font-bold text-[#0A0F0D]">
                  Email Anggota Terdaftar
                </label>
                <input
                  id="inv-email"
                  type="email"
                  required
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="warga@civora.id"
                  className="w-full h-10 px-3.5 rounded-xl border-2 border-[#0A0F0D]/25 bg-[#F4F6F1] text-sm"
                />
              </div>
              <div className="sm:col-span-5 space-y-1">
                <label htmlFor="inv-role" className="text-xs font-bold text-[#0A0F0D]">
                  Peran Pengurus
                </label>
                <select
                  id="inv-role"
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value as "coordinator" | "owner")}
                  className="w-full h-10 px-3 rounded-xl border-2 border-[#0A0F0D]/25 bg-[#F4F6F1] text-sm"
                >
                  <option value="coordinator">Koordinator</option>
                  <option value="owner">Pemilik (Owner)</option>
                </select>
              </div>
            </div>
            <Button type="submit" size="sm" disabled={inviting}>
              <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
              {inviting ? "Menambahkan..." : "Tambahkan Pengurus"}
            </Button>
          </form>

          <div className="pt-3 border-t-2 border-[#0A0F0D]/10 space-y-2">
            <div className="text-xs font-extrabold text-[#0A0F0D]">
              Daftar Pengurus Aktif ({orgMembers.length})
            </div>
            <div className="space-y-2 max-h-56 overflow-y-auto">
              {orgMembers.map((m) => (
                <div
                  key={m.id}
                  className="rounded-xl border border-[#D2DCD4] bg-[#F4F6F1] px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-[#0A0F0D] truncate">
                      {m.user?.full_name || m.user_id}
                    </div>
                    <div className="text-[#4F6259] truncate">{m.user?.email || ""}</div>
                  </div>
                  <span className="font-mono-tech rounded-full bg-[#112822] text-[#D6EE30] px-2.5 py-0.5 text-[10px] font-bold uppercase shrink-0">
                    {m.member_role}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Modal>
    </DashboardShell>
  );
}
