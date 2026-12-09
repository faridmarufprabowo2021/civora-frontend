"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  Camera,
  CheckCircle2,
  HandHeart,
  MapPin,
  PlusCircle,
  Sparkles,
  Users,
} from "lucide-react";
import { DashboardShell } from "@/components/civora/DashboardShell";
import { ActionabilityBadge, Button, EmptyState, StatusBadge } from "@/components/ui/primitives";
import { Modal } from "@/components/ui/Modal";
import { HandwrittenNote, TactileIconTile } from "@/components/ui/tactile-motion";
import { apiFetch, uploadImage } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import { ActionNetworkItem, Activity, ActivityRegistration, Category } from "@/lib/types";
import { useAuth } from "@/components/providers/AuthProvider";
import { getRbacCapabilities } from "@/lib/rbac";

const NETWORK_PASTELS = ["bg-[#86EFAC]", "bg-[#FDE047]", "bg-[#7DD3FC]", "bg-[#FDBA74]"];

export default function DashboardActionNetworkPage() {
  const { user, memberships } = useAuth();
  const [networkItems, setNetworkItems] = useState<ActionNetworkItem[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [actCategories, setActCategories] = useState<Category[]>([]);
  const [actFilter, setActFilter] = useState<"all" | "open" | "completed">("all");

  const [createOpen, setCreateOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState<ActionNetworkItem | null>(null);
  const [orgId, setOrgId] = useState("");
  const [catId, setCatId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [locationName, setLocationName] = useState("");
  const [quota, setQuota] = useState(20);
  const [saving, setSaving] = useState(false);

  const [manageAct, setManageAct] = useState<{
    activity: Activity;
    registrations: ActivityRegistration[];
  } | null>(null);
  const [impactOpen, setImpactOpen] = useState(false);
  const [impactSummary, setImpactSummary] = useState("");
  const [attendedCount, setAttendedCount] = useState(0);
  const [totalHours, setTotalHours] = useState(0);
  const [beforeUrl, setBeforeUrl] = useState("/uploads/demo-park-before.svg");
  const [afterUrl, setAfterUrl] = useState("/uploads/demo-park-after.svg");
  const [resolveLinked, setResolveLinked] = useState(true);

  const rbac = getRbacCapabilities(user, memberships);
  const eligibleOrgs = rbac.verifiedCommunities;
  const canManage = rbac.canCreateActivity;

  const loadAll = useCallback(async () => {
    apiFetch<ActionNetworkItem[]>("/api/v1/action-network")
      .then((r) => setNetworkItems(r.data))
      .catch(() => {});
    apiFetch<Activity[]>("/api/v1/activities")
      .then((r) => setActivities(r.data))
      .catch(() => {});
    apiFetch<Category[]>("/api/v1/categories?scope=activity")
      .then((r) => {
        setActCategories(r.data);
        if (r.data[0]) setCatId(r.data[0].id);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const deepLinkHandledRef = useRef(false);

  useEffect(() => {
    if (eligibleOrgs[0] && !orgId) {
      setOrgId(eligibleOrgs[0].organization_id);
    }
  }, [eligibleOrgs, orgId]);

  useEffect(() => {
    if (deepLinkHandledRef.current || !canManage || networkItems.length === 0) return;
    if (typeof window === "undefined") return;
    const rid = new URLSearchParams(window.location.search).get("report_id");
    if (!rid) return;
    const matched = networkItems.find((it) => it.report.id === rid);
    if (matched) {
      deepLinkHandledRef.current = true;
      setSelectedReport(matched);
      setTitle(`Aksi Kolaboratif: ${matched.report.title}`);
      setDescription(
        `Menindaklanjuti laporan ${matched.report.tracking_code} di ${matched.report.address_text} bersama warga dan relawan.`
      );
      setLocationName(matched.report.address_text);
      setCreateOpen(true);
    }
  }, [canManage, networkItems]);

  const openCreateFromReport = (item: ActionNetworkItem | null) => {
    setSelectedReport(item);
    if (item) {
      setTitle(`Aksi Kolaboratif: ${item.report.title}`);
      setDescription(
        `Menindaklanjuti laporan ${item.report.tracking_code} di ${item.report.address_text} bersama warga dan relawan.`
      );
      setLocationName(item.report.address_text);
    } else {
      setTitle("");
      setDescription("");
      setLocationName("");
    }
    setCreateOpen(true);
  };

  const handleCreateActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orgId) return;
    setSaving(true);
    try {
      const rep = selectedReport?.report;
      const start = new Date(Date.now() + 72 * 3600 * 1000).toISOString();
      const end = new Date(Date.now() + 75 * 3600 * 1000).toISOString();
      await apiFetch("/api/v1/activities", {
        method: "POST",
        body: JSON.stringify({
          organization_id: orgId,
          linked_report_id: rep?.id || null,
          category_id: catId,
          region_id: rep?.region_id || eligibleOrgs[0]?.organization?.region_id || "",
          title,
          description,
          start_at: start,
          end_at: end,
          latitude: rep?.latitude ?? -7.0555,
          longitude: rep?.longitude ?? 110.4401,
          location_name: locationName,
          volunteer_quota: Number(quota),
        }),
      });
      setCreateOpen(false);
      await loadAll();
    } finally {
      setSaving(false);
    }
  };

  const openManageActivity = async (actId: string) => {
    const res = await apiFetch<{
      activity: Activity;
      registrations: ActivityRegistration[];
    }>(`/api/v1/activities/${actId}`);
    setManageAct(res.data);
  };

  const markAttendance = async (actId: string, regId: string, status: string) => {
    await apiFetch(`/api/v1/activities/${actId}/registrations/${regId}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    await openManageActivity(actId);
  };

  const handlePublishImpact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manageAct) return;
    setSaving(true);
    try {
      await apiFetch(`/api/v1/activities/${manageAct.activity.id}/impact`, {
        method: "POST",
        body: JSON.stringify({
          summary: impactSummary,
          attended_count: Number(attendedCount),
          total_volunteer_hours: Number(totalHours),
          before_photo_url: beforeUrl,
          after_photo_url: afterUrl,
          resolve_linked_report: resolveLinked,
        }),
      });
      setImpactOpen(false);
      setManageAct(null);
      await loadAll();
    } finally {
      setSaving(false);
    }
  };

  const handleUploadPhoto = async (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (url: string) => void
  ) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const url = await uploadImage(f);
    setter(url);
  };

  const filteredActivities = activities.filter((act) => {
    if (actFilter === "completed") return act.status === "completed";
    if (actFilter === "open") return act.status !== "completed";
    return true;
  });

  return (
    <DashboardShell
      badge="M4 · Mobilisasi Relawan"
      title="CIVORA Action"
      highlight="Network"
      subtitle="Ubah laporan terverifikasi menjadi kegiatan gotong royong komunitas, kelola kehadiran relawan, dan publikasikan bukti Before/After."
      actions={
        canManage && (
          <Button variant="primary" size="sm" onClick={() => openCreateFromReport(null)}>
            <PlusCircle className="w-4 h-4" strokeWidth={2.4} aria-hidden="true" />
            Buat Kegiatan Mandiri
          </Button>
        )
      }
    >
      {!canManage && (
        <div className="rounded-2xl border-2 border-[#0A0F0D] bg-[#EAF4F8] shadow-[3px_3px_0px_#0A0F0D] p-4 sm:px-5 text-xs sm:text-sm text-[#0A0F0D] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 max-w-2xl">
            <TactileIconTile bgClass="bg-[#7DD3FC]" size="sm">
              <Sparkles className="w-4 h-4" strokeWidth={2.4} aria-hidden="true" />
            </TactileIconTile>
            {rbac.effectiveRole === "authority" ? (
              <span>
                <strong>Pemisahan Tugas RBAC ({rbac.roleLabel}):</strong> Mitra Instansi berwenang
                memverifikasi &amp; menindaklanjuti eskalasi laporan. Pembuatan kegiatan relawan
                khusus untuk Komunitas atau Kampus Terverifikasi.
              </span>
            ) : (
              <span>
                <strong>Mode Warga &amp; Relawan:</strong> Anda dapat mendaftar menjadi relawan di
                kegiatan terbuka. Untuk membuat kegiatan baru, daftarkan komunitas/kampus agar
                diverifikasi Admin.
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {rbac.effectiveRole === "authority" ? (
              <Link href="/dashboard/reports">
                <Button size="sm" variant="primary">
                  Buka Antrean Verifikasi
                </Button>
              </Link>
            ) : (
              <>
                <Link href="/community">
                  <Button size="sm" variant="primary">
                    Daftar Jadi Relawan
                  </Button>
                </Link>
                <Link href="/dashboard/organizations">
                  <Button size="sm" variant="secondary">
                    Daftarkan Komunitas
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}

      {/* Shelf 1: Dotted Pastel Ready-to-Act Issues */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-1">
            <HandwrittenNote>ambil satu laporan, ubah jadi kerja bakti terukur</HandwrittenNote>
            <div className="flex items-center gap-3 pt-1">
              <TactileIconTile bgClass="bg-[#D6EE30]" size="md">
                <HandHeart className="w-5 h-5" strokeWidth={2.4} aria-hidden="true" />
              </TactileIconTile>
              <div>
                <h2 className="font-display text-xl font-extrabold text-[#0A0F0D]">
                  Isu Siap Ditindaklanjuti
                </h2>
                <p className="font-mono-tech text-xs text-[#4F6259] tabular-nums">
                  {networkItems.length} laporan siap kolaborasi
                </p>
              </div>
            </div>
          </div>
        </div>

        {networkItems.length === 0 ? (
          <EmptyState
            icon={<HandHeart className="w-5 h-5" />}
            title="Belum ada isu terbuka"
            description="Laporan terverifikasi dengan jalur komunitas atau hybrid akan tampil di sini."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {networkItems.map((item, idx) => (
              <div
                key={item.report.id}
                className="rounded-[1.35rem] border-2 border-[#0A0F0D] bg-white shadow-[4px_4px_0px_#0A0F0D] hover:-translate-y-1 hover:shadow-[6px_6px_0px_#0A0F0D] transition-all overflow-hidden flex flex-col"
              >
                <div
                  className={`h-24 p-4 border-b-2 border-[#0A0F0D] dotted-card-pattern flex items-start justify-between gap-2 ${
                    NETWORK_PASTELS[idx % NETWORK_PASTELS.length]
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-mono-tech rounded-full bg-white border-[1.5px] border-[#0A0F0D] px-2.5 py-0.5 text-[11px] font-extrabold text-[#0A0F0D]">
                      0{idx + 1}
                    </span>
                    <span className="font-mono-tech rounded-full bg-[#112822] text-[#D6EE30] border border-[#0A0F0D] px-2.5 py-0.5 text-[11px] font-bold">
                      {item.report.tracking_code}
                    </span>
                  </div>
                  <StatusBadge status={item.report.status} />
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <ActionabilityBadge actionability={item.report.actionability} />
                    </div>
                    <h3 className="font-display text-base sm:text-lg font-extrabold text-[#0A0F0D] leading-snug">
                      {item.report.title}
                    </h3>
                    <p className="text-xs text-[#4F6259] flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#145C43] shrink-0" aria-hidden="true" />
                      <span>{item.report.address_text}</span>
                    </p>
                  </div>

                  <div className="pt-3 border-t-2 border-[#0A0F0D]/10 flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono-tech text-xs font-bold text-[#4F6259]">
                      {item.linked_activities.length > 0
                        ? `${item.linked_activities.length} kegiatan tertaut`
                        : "Belum ada kegiatan"}
                    </span>
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/issues/${item.report.id}`}
                        className="text-xs font-extrabold text-[#0A0F0D] hover:text-[#145C43] inline-flex items-center gap-1"
                      >
                        Detail <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>
                      {canManage && item.linked_activities.length === 0 && (
                        <Button size="sm" onClick={() => openCreateFromReport(item)}>
                          Inisiasi Aksi
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Shelf 2: Community Activity Passes with Quota Bars */}
      <section className="space-y-4 pt-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <TactileIconTile bgClass="bg-[#7DD3FC]" size="md">
              <Users className="w-5 h-5" strokeWidth={2.4} aria-hidden="true" />
            </TactileIconTile>
            <div>
              <h2 className="font-display text-xl font-extrabold text-[#0A0F0D]">
                Pas Kegiatan Komunitas
              </h2>
              <p className="font-mono-tech text-xs text-[#4F6259] tabular-nums">
                {activities.length} kegiatan tercatat
              </p>
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Filter status kegiatan"
            className="inline-flex items-center rounded-full border-2 border-[#0A0F0D] bg-white p-1 gap-1 shadow-[2px_2px_0px_#0A0F0D]"
          >
            {[
              { id: "all", label: `Semua ${activities.length}` },
              { id: "open", label: "Terbuka" },
              { id: "completed", label: "Selesai" },
            ].map((tab) => {
              const active = actFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActFilter(tab.id as "all" | "open" | "completed")}
                  className={`rounded-full px-3.5 py-1 text-xs font-bold transition-colors ${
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
        </div>

        <div className="space-y-4">
          {filteredActivities.map((act) => {
            const canEditActivity = rbac.canManageActivity(act.organization_id);
            const ratio = Math.min(
              100,
              Math.round((act.registered_count / Math.max(1, act.volunteer_quota)) * 100)
            );
            return (
              <div
                key={act.id}
                className="rounded-[1.35rem] border-2 border-[#0A0F0D] bg-white shadow-[4px_4px_0px_#0A0F0D] grid grid-cols-1 md:grid-cols-12 overflow-hidden transition-transform hover:-translate-y-0.5"
              >
                <div className="md:col-span-8 p-5 sm:p-6 space-y-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-extrabold text-[#145C43]">{act.organization?.name}</span>
                    <span
                      className={`rounded-full border border-[#0A0F0D]/30 px-2.5 py-0.5 font-extrabold ${
                        act.status === "completed"
                          ? "bg-[#112822] text-[#D6EE30]"
                          : "bg-[#D6EE30] text-[#0A0F0D]"
                      }`}
                    >
                      {act.status === "completed" ? "Selesai & Terdokumentasi" : "Terbuka"}
                    </span>
                    {act.linked_report && (
                      <span className="font-mono-tech rounded-full bg-[#112822] text-[#D6EE30] px-2.5 py-0.5 text-[10px] font-bold">
                        Terkait {act.linked_report.tracking_code}
                      </span>
                    )}
                  </div>

                  <div className="font-display text-base sm:text-lg font-extrabold text-[#0A0F0D]">
                    {act.title}
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-[#4F6259]">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <Calendar className="w-3.5 h-3.5 text-[#145C43]" aria-hidden="true" />
                      {formatDateTime(act.start_at)}
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-mono-tech font-bold text-[#0A0F0D] tabular-nums">
                      <Users className="w-3.5 h-3.5 text-[#145C43]" aria-hidden="true" />
                      {act.registered_count}/{act.volunteer_quota} relawan ({ratio}%)
                    </span>
                  </div>

                  {/* Live Quota Capsule Bar */}
                  <div className="h-2.5 w-full max-w-md rounded-full border-[1.5px] border-[#0A0F0D] bg-[#F4F6F1] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#D6EE30] border-r border-[#0A0F0D]"
                      style={{ width: `${Math.max(6, ratio)}%` }}
                    />
                  </div>
                </div>

                <div className="md:col-span-4 border-t-2 md:border-t-0 md:border-l-2 border-dashed border-[#0A0F0D]/25 p-5 sm:p-6 flex flex-wrap md:flex-col justify-center gap-2.5 bg-[#F4F6F1]">
                  {canEditActivity ? (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openManageActivity(act.id)}
                      >
                        Kelola Relawan
                      </Button>
                      {act.status !== "completed" && (
                        <Button
                          size="sm"
                          variant="primary"
                          onClick={async () => {
                            await openManageActivity(act.id);
                            setAttendedCount(act.registered_count || 1);
                            setTotalHours((act.registered_count || 1) * 3);
                            setImpactSummary("");
                            setImpactOpen(true);
                          }}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          Selesaikan &amp; Lapor Dampak
                        </Button>
                      )}
                    </>
                  ) : (
                    <span className="text-xs font-semibold text-[#4F6259]">
                      Dikelola oleh {act.organization?.name}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title={
          selectedReport
            ? `Inisiasi Aksi untuk ${selectedReport.report.tracking_code}`
            : "Buat Kegiatan Komunitas Baru"
        }
      >
        <form onSubmit={handleCreateActivity} className="space-y-4">
          <div className="space-y-1">
            <label htmlFor="act-org" className="text-xs font-bold text-[#0A0F0D]">
              Organisasi Penyelenggara
            </label>
            <select
              id="act-org"
              value={orgId}
              onChange={(e) => setOrgId(e.target.value)}
              className="w-full h-11 px-4 rounded-xl border-2 border-[#0A0F0D]/25 bg-[#F4F6F1] text-sm"
            >
              {eligibleOrgs.map((m) => (
                <option key={m.organization_id} value={m.organization_id}>
                  {m.organization?.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label htmlFor="act-cat" className="text-xs font-bold text-[#0A0F0D]">
              Kategori Kegiatan
            </label>
            <select
              id="act-cat"
              value={catId}
              onChange={(e) => setCatId(e.target.value)}
              className="w-full h-11 px-4 rounded-xl border-2 border-[#0A0F0D]/25 bg-[#F4F6F1] text-sm"
            >
              {actCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label htmlFor="act-title" className="text-xs font-bold text-[#0A0F0D]">
              Judul Kegiatan
            </label>
            <input
              id="act-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full h-11 px-4 rounded-xl border-2 border-[#0A0F0D]/25 bg-[#F4F6F1] text-sm"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="act-desc" className="text-xs font-bold text-[#0A0F0D]">
              Deskripsi &amp; Kebutuhan
            </label>
            <textarea
              id="act-desc"
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-3.5 rounded-xl border-2 border-[#0A0F0D]/25 bg-[#F4F6F1] text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label htmlFor="act-loc" className="text-xs font-bold text-[#0A0F0D]">
                Lokasi
              </label>
              <input
                id="act-loc"
                type="text"
                required
                value={locationName}
                onChange={(e) => setLocationName(e.target.value)}
                className="w-full h-11 px-4 rounded-xl border-2 border-[#0A0F0D]/25 bg-[#F4F6F1] text-sm"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="act-quota" className="text-xs font-bold text-[#0A0F0D]">
                Kuota Relawan
              </label>
              <input
                id="act-quota"
                type="number"
                min={1}
                max={500}
                value={quota}
                onChange={(e) => setQuota(Number(e.target.value))}
                className="w-full h-11 px-4 rounded-xl border-2 border-[#0A0F0D]/25 bg-[#F4F6F1] text-sm"
              />
            </div>
          </div>
          <Button type="submit" className="w-full" disabled={saving}>
            {saving ? "Membuat Kegiatan..." : "Publikasikan Kegiatan"}
          </Button>
        </form>
      </Modal>

      <Modal
        open={Boolean(manageAct) && !impactOpen}
        onClose={() => setManageAct(null)}
        title={`Relawan: ${manageAct?.activity.title || ""}`}
        subtitle={`${manageAct?.registrations.length || 0} peserta terdaftar`}
      >
        {manageAct && (
          <div className="space-y-3">
            {manageAct.registrations.length === 0 ? (
              <p className="text-sm text-[#4F6259]">Belum ada relawan yang mendaftar.</p>
            ) : (
              manageAct.registrations.map((reg) => (
                <div
                  key={reg.id}
                  className="rounded-xl border-2 border-[#0A0F0D]/20 bg-[#F4F6F1] p-3.5 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-sm font-extrabold text-[#0A0F0D]">
                      {reg.user?.full_name}
                    </div>
                    <div className="text-xs text-[#4F6259]">
                      Status: <strong>{reg.status}</strong> {reg.note ? `· ${reg.note}` : ""}
                    </div>
                  </div>
                  {reg.status !== "attended" && (
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => markAttendance(manageAct.activity.id, reg.id, "attended")}
                    >
                      Tandai Hadir
                    </Button>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </Modal>

      <Modal
        open={impactOpen && Boolean(manageAct)}
        onClose={() => setImpactOpen(false)}
        title="Publikasikan Laporan Dampak & Before/After"
        subtitle={manageAct?.activity.title}
      >
        <form onSubmit={handlePublishImpact} className="space-y-4">
          <div className="space-y-1">
            <label htmlFor="imp-summary" className="text-xs font-bold text-[#0A0F0D]">
              Ringkasan Hasil Kegiatan
            </label>
            <textarea
              id="imp-summary"
              required
              minLength={10}
              rows={3}
              value={impactSummary}
              onChange={(e) => setImpactSummary(e.target.value)}
              placeholder="Contoh: Berhasil membersihkan 200 kg sampah dan membuka saluran air sepanjang 120 meter."
              className="w-full p-3.5 rounded-xl border-2 border-[#0A0F0D]/25 bg-[#F4F6F1] text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label htmlFor="imp-att" className="text-xs font-bold text-[#0A0F0D]">
                Relawan Hadir
              </label>
              <input
                id="imp-att"
                type="number"
                min={1}
                value={attendedCount}
                onChange={(e) => setAttendedCount(Number(e.target.value))}
                className="w-full h-11 px-4 rounded-xl border-2 border-[#0A0F0D]/25 bg-[#F4F6F1] text-sm"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="imp-hours" className="text-xs font-bold text-[#0A0F0D]">
                Total Jam Kontribusi
              </label>
              <input
                id="imp-hours"
                type="number"
                min={1}
                step="0.5"
                value={totalHours}
                onChange={(e) => setTotalHours(Number(e.target.value))}
                className="w-full h-11 px-4 rounded-xl border-2 border-[#0A0F0D]/25 bg-[#F4F6F1] text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <span className="text-xs font-bold text-[#0A0F0D] block">Foto Sebelum</span>
              <img
                src={beforeUrl}
                alt="Before"
                className="w-full h-24 object-cover rounded-xl border-2 border-[#0A0F0D]"
              />
              <label className="inline-flex items-center gap-1.5 text-xs text-[#145C43] font-extrabold cursor-pointer">
                <Camera className="w-3.5 h-3.5" aria-hidden="true" /> Ganti Foto
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleUploadPhoto(e, setBeforeUrl)}
                />
              </label>
            </div>
            <div className="space-y-1.5">
              <span className="text-xs font-bold text-[#0A0F0D] block">Foto Sesudah</span>
              <img
                src={afterUrl}
                alt="After"
                className="w-full h-24 object-cover rounded-xl border-2 border-[#0A0F0D]"
              />
              <label className="inline-flex items-center gap-1.5 text-xs text-[#145C43] font-extrabold cursor-pointer">
                <Camera className="w-3.5 h-3.5" aria-hidden="true" /> Ganti Foto
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleUploadPhoto(e, setAfterUrl)}
                />
              </label>
            </div>
          </div>

          {manageAct?.activity.linked_report_id && (
            <label className="flex items-center gap-2 text-xs font-bold text-[#0A0F0D] cursor-pointer">
              <input
                type="checkbox"
                checked={resolveLinked}
                onChange={(e) => setResolveLinked(e.target.checked)}
                className="w-4 h-4 rounded"
              />
              Otomatis tandai laporan tertaut sebagai Selesai (Resolved) di Transparansi Publik
            </label>
          )}

          <Button type="submit" className="w-full" disabled={saving}>
            {saving ? "Mempublikasikan..." : "Publikasikan & Simpan Dampak"}
          </Button>
        </form>
      </Modal>
    </DashboardShell>
  );
}
