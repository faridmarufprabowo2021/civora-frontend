"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Megaphone, PlusCircle, Search, ThumbsUp } from "lucide-react";
import { DashboardShell } from "@/components/civora/DashboardShell";
import { Button, EmptyState } from "@/components/ui/primitives";
import { Modal } from "@/components/ui/Modal";
import { HandwrittenNote } from "@/components/ui/tactile-motion";
import { apiFetch } from "@/lib/api";
import { PROPOSAL_STATUS_LABELS } from "@/lib/format";
import { Category, Proposal, Region } from "@/lib/types";
import { useAuth } from "@/components/providers/AuthProvider";

const VOICE_PASTELS = ["bg-[#D8B4FE]", "bg-[#7DD3FC]", "bg-[#FDE047]", "bg-[#86EFAC]"];

export default function DashboardVoicePage() {
  const { user, memberships } = useAuth();
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [regions, setRegions] = useState<Region[]>([]);
  const [createOpen, setCreateOpen] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [catId, setCatId] = useState("");
  const [regId, setRegId] = useState("");
  const [title, setTitle] = useState("");
  const [problemContext, setProblemContext] = useState("");
  const [proposedSolution, setProposedSolution] = useState("");
  const [expectedImpact, setExpectedImpact] = useState("");
  const [addressText, setAddressText] = useState("");
  const [saving, setSaving] = useState(false);

  const isReviewer =
    user?.system_role === "admin" ||
    memberships.some(
      (m) => m.organization?.type === "authority" && m.organization.verification_status === "verified"
    );

  const loadAll = useCallback(async () => {
    apiFetch<Proposal[]>("/api/v1/proposals")
      .then((r) => setProposals(r.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadAll();
    apiFetch<Category[]>("/api/v1/categories?scope=proposal")
      .then((r) => {
        setCategories(r.data);
        if (r.data[0]) setCatId(r.data[0].id);
      })
      .catch(() => {});
    apiFetch<Region[]>("/api/v1/regions")
      .then((r) => {
        setRegions(r.data);
        const d = r.data.find((x) => x.level === "district") || r.data[0];
        if (d) setRegId(d.id);
      })
      .catch(() => {});
  }, [loadAll]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const reg = regions.find((r) => r.id === regId);
      await apiFetch("/api/v1/proposals", {
        method: "POST",
        body: JSON.stringify({
          category_id: catId,
          region_id: regId,
          title,
          problem_context: problemContext,
          proposed_solution: proposedSolution,
          expected_impact: expectedImpact,
          latitude: reg?.center_lat ?? -7.05,
          longitude: reg?.center_lng ?? 110.43,
          address_text: addressText,
        }),
      });
      setCreateOpen(false);
      setTitle("");
      setProblemContext("");
      setProposedSolution("");
      setExpectedImpact("");
      setAddressText("");
      await loadAll();
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateStatus = async (id: string, status: string) => {
    await apiFetch(`/api/v1/proposals/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    await loadAll();
  };

  const filtered = proposals.filter((p) => {
    if (statusFilter && p.status !== statusFilter) return false;
    const q = search.trim().toLowerCase();
    if (q && !`${p.title} ${p.proposed_solution} ${p.category?.name || ""}`.toLowerCase().includes(q)) {
      return false;
    }
    return true;
  });

  return (
    <DashboardShell
      badge="M2 · Aspirasi Warga"
      title="CIVORA"
      highlight="Voice"
      subtitle="Ajukan gagasan pembangunan lingkungan secara terstruktur dan pantau status evaluasi dari mitra instansi."
      actions={
        <Button size="sm" onClick={() => setCreateOpen(true)}>
          <PlusCircle className="w-4 h-4" strokeWidth={2.4} aria-hidden="true" />
          Ajukan Usulan Baru
        </Button>
      }
    >
      {/* Search + Status Pills */}
      <div className="space-y-3">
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
              placeholder="Cari usulan pembangunan atau kategori..."
              className="w-full h-12 pl-11 pr-4 rounded-2xl bg-white border-2 border-[#0A0F0D] shadow-[2px_2px_0px_#0A0F0D] text-sm text-[#0A0F0D]"
            />
          </div>
          <span className="font-mono-tech text-xs font-extrabold text-[#0A0F0D] shrink-0">
            {filtered.length} Usulan
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Filter status usulan"
            className="inline-flex flex-wrap items-center rounded-full border-2 border-[#0A0F0D] bg-white p-1 gap-1 shadow-[2px_2px_0px_#0A0F0D]"
          >
            {[
              { value: "", label: "Semua" },
              { value: "open", label: "Terbuka" },
              { value: "under_review", label: "Ditinjau" },
              { value: "responded", label: "Ditanggapi" },
              { value: "adopted", label: "Diadopsi" },
            ].map((st) => {
              const active = statusFilter === st.value;
              return (
                <button
                  key={st.label}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStatusFilter(st.value)}
                  className={`rounded-full px-3.5 py-1 text-xs font-bold transition-colors ${
                    active
                      ? "bg-[#112822] text-[#D6EE30]"
                      : "text-[#43544C] hover:text-[#0A0F0D]"
                  }`}
                >
                  {st.label}
                </button>
              );
            })}
          </div>
          <HandwrittenNote>1 akun = 1 suara partisipatif</HandwrittenNote>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Megaphone className="w-5 h-5" />}
          title="Belum ada usulan yang cocok"
          description="Coba ubah filter atau ajukan gagasan pembangunan baru untuk wilayahmu."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((p, idx) => (
            <div
              key={p.id}
              className="rounded-[1.35rem] border-2 border-[#0A0F0D] bg-white shadow-[4px_4px_0px_#0A0F0D] hover:-translate-y-1 hover:shadow-[6px_6px_0px_#0A0F0D] transition-all overflow-hidden flex flex-col"
            >
              <div
                className={`h-24 p-4 border-b-2 border-[#0A0F0D] dotted-card-pattern flex items-start justify-between gap-2 ${
                  VOICE_PASTELS[idx % VOICE_PASTELS.length]
                }`}
              >
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-mono-tech rounded-full bg-[#112822] text-[#D6EE30] border border-[#0A0F0D] px-2.5 py-0.5 text-[11px] font-extrabold">
                    #{String(idx + 1).padStart(2, "0")}
                  </span>
                  <span className="rounded-full bg-white border-[1.5px] border-[#0A0F0D] px-2.5 py-0.5 text-[11px] font-extrabold text-[#0A0F0D]">
                    {p.category?.name}
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-white border-[1.5px] border-[#0A0F0D] px-2.5 py-0.5 font-mono-tech text-[11px] font-extrabold text-[#0A0F0D] tabular-nums">
                  <ThumbsUp className="w-3 h-3 text-[#145C43]" strokeWidth={2.5} aria-hidden="true" />
                  {p.support_count}
                </span>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <span className="inline-flex items-center rounded-full bg-[#F4F6F1] border border-[#0A0F0D]/25 px-2.5 py-0.5 text-[11px] font-bold text-[#0A0F0D]">
                    {PROPOSAL_STATUS_LABELS[p.status] || p.status}
                  </span>
                  <h2 className="font-display text-base sm:text-lg font-extrabold text-[#0A0F0D] leading-snug">
                    {p.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#43544C] line-clamp-2 leading-relaxed">
                    {p.proposed_solution}
                  </p>
                </div>

                {isReviewer && (
                  <div className="pt-3 border-t-2 border-[#0A0F0D]/10 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-[#4F6259]">Status Evaluasi:</span>
                    <select
                      aria-label={`Ubah status usulan ${p.title}`}
                      value={p.status}
                      onChange={(e) => handleUpdateStatus(p.id, e.target.value)}
                      className="h-9 px-3 rounded-full border-2 border-[#0A0F0D] bg-[#F4F6F1] text-xs font-extrabold text-[#0A0F0D]"
                    >
                      <option value="open">Terbuka</option>
                      <option value="under_review">Ditinjau</option>
                      <option value="responded">Ditanggapi Mitra</option>
                      <option value="adopted">Diadopsi Program</option>
                      <option value="archived">Diarsipkan</option>
                    </select>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Ajukan Usulan Pembangunan (CIVORA Voice)"
        subtitle="Usulan yang jelas memudahkan warga mendukung dan mitra meninjau."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label htmlFor="v-cat" className="text-xs font-bold text-[#0A0F0D]">
                Kategori
              </label>
              <select
                id="v-cat"
                value={catId}
                onChange={(e) => setCatId(e.target.value)}
                className="w-full h-11 px-4 rounded-xl border-2 border-[#0A0F0D]/25 bg-[#F4F6F1] text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label htmlFor="v-reg" className="text-xs font-bold text-[#0A0F0D]">
                Wilayah
              </label>
              <select
                id="v-reg"
                value={regId}
                onChange={(e) => setRegId(e.target.value)}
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
            <label htmlFor="v-title" className="text-xs font-bold text-[#0A0F0D]">
              Judul Usulan
            </label>
            <input
              id="v-title"
              type="text"
              required
              minLength={5}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Penambahan Lampu Jalan Tenaga Surya di Gang Melati"
              className="w-full h-11 px-4 rounded-xl border-2 border-[#0A0F0D]/25 bg-[#F4F6F1] text-sm"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="v-context" className="text-xs font-bold text-[#0A0F0D]">
              Latar Belakang Masalah
            </label>
            <textarea
              id="v-context"
              required
              rows={2}
              value={problemContext}
              onChange={(e) => setProblemContext(e.target.value)}
              className="w-full p-3.5 rounded-xl border-2 border-[#0A0F0D]/25 bg-[#F4F6F1] text-sm"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="v-sol" className="text-xs font-bold text-[#0A0F0D]">
              Solusi yang Diusulkan
            </label>
            <textarea
              id="v-sol"
              required
              minLength={10}
              rows={3}
              value={proposedSolution}
              onChange={(e) => setProposedSolution(e.target.value)}
              className="w-full p-3.5 rounded-xl border-2 border-[#0A0F0D]/25 bg-[#F4F6F1] text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label htmlFor="v-addr" className="text-xs font-bold text-[#0A0F0D]">
                Lokasi Usulan
              </label>
              <input
                id="v-addr"
                type="text"
                required
                value={addressText}
                onChange={(e) => setAddressText(e.target.value)}
                className="w-full h-11 px-4 rounded-xl border-2 border-[#0A0F0D]/25 bg-[#F4F6F1] text-sm"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="v-impact" className="text-xs font-bold text-[#0A0F0D]">
                Dampak Diharapkan
              </label>
              <input
                id="v-impact"
                type="text"
                required
                value={expectedImpact}
                onChange={(e) => setExpectedImpact(e.target.value)}
                className="w-full h-11 px-4 rounded-xl border-2 border-[#0A0F0D]/25 bg-[#F4F6F1] text-sm"
              />
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={saving}>
            <Megaphone className="w-4 h-4" aria-hidden="true" />
            {saving ? "Mengirim..." : "Publikasikan Usulan"}
          </Button>
        </form>
      </Modal>
    </DashboardShell>
  );
}
