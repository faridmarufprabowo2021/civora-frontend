"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Bell, CheckCheck } from "lucide-react";
import { DashboardShell } from "@/components/civora/DashboardShell";
import { Button, EmptyState } from "@/components/ui/primitives";
import { TactileIconTile } from "@/components/ui/tactile-motion";
import { apiFetch } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import { NotificationItem } from "@/lib/types";
import { useAuth } from "@/components/providers/AuthProvider";

export default function NotificationsPage() {
  const { refreshSession } = useAuth();
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [filter, setFilter] = useState<"all" | "unread">("all");

  const loadNotifications = useCallback(async () => {
    const res = await apiFetch<NotificationItem[]>("/api/v1/notifications");
    setItems(res.data);
  }, []);

  useEffect(() => {
    loadNotifications().catch(() => {});
  }, [loadNotifications]);

  const markRead = async (id: string) => {
    await apiFetch(`/api/v1/notifications/${id}/read`, { method: "PATCH" });
    await loadNotifications();
    await refreshSession();
  };

  const unreadCount = items.filter((i) => !i.read_at).length;
  const visible = filter === "unread" ? items.filter((i) => !i.read_at) : items;

  return (
    <DashboardShell
      badge="Pembaruan Langsung"
      title="Pusat"
      highlight="Notifikasi"
      subtitle="Pembaruan status laporan, peluang Action Network, dan verifikasi organisasi."
      actions={
        unreadCount > 0 && (
          <Button size="sm" variant="outline" onClick={() => markRead("all")}>
            <CheckCheck className="w-4 h-4" strokeWidth={2.4} aria-hidden="true" />
            Tandai Semua Dibaca
          </Button>
        )
      }
    >
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div
          role="tablist"
          aria-label="Filter notifikasi"
          className="inline-flex items-center rounded-full border-2 border-[#0A0F0D] bg-white p-1 gap-1 shadow-[2px_2px_0px_#0A0F0D]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={filter === "all"}
            onClick={() => setFilter("all")}
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
              filter === "all"
                ? "bg-[#112822] text-[#D6EE30]"
                : "text-[#43544C] hover:text-[#0A0F0D]"
            }`}
          >
            Semua {items.length}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filter === "unread"}
            onClick={() => setFilter("unread")}
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
              filter === "unread"
                ? "bg-[#112822] text-[#D6EE30]"
                : "text-[#43544C] hover:text-[#0A0F0D]"
            }`}
          >
            Belum Dibaca {unreadCount}
          </button>
        </div>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={<Bell className="w-5 h-5" strokeWidth={2.4} aria-hidden="true" />}
          title={filter === "unread" ? "Semua notifikasi sudah dibaca" : "Belum ada notifikasi"}
          description="Aktivitas terbaru terkait laporan dan kegiatan Anda akan muncul di sini."
        />
      ) : (
        <ul className="space-y-3">
          {visible.map((n) => {
            const unread = !n.read_at;
            return (
              <li
                key={n.id}
                className={`rounded-2xl border-2 border-[#0A0F0D] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all ${
                  unread
                    ? "bg-[#EEF7E0] shadow-[3px_3px_0px_#0A0F0D]"
                    : "bg-white shadow-[2px_2px_0px_#0A0F0D]"
                }`}
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <TactileIconTile
                    bgClass={unread ? "bg-[#D6EE30]" : "bg-[#FDA4AF]"}
                    size="md"
                  >
                    <Bell className="w-4 h-4" strokeWidth={2.4} aria-hidden="true" />
                  </TactileIconTile>

                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      {unread && (
                        <span className="font-mono-tech rounded-full bg-[#112822] text-[#D6EE30] px-2 py-0.5 text-[10px] font-extrabold uppercase">
                          Baru
                        </span>
                      )}
                      <h2 className="font-display text-sm sm:text-base font-extrabold text-[#0A0F0D]">
                        {n.title}
                      </h2>
                    </div>
                    <p className="text-xs sm:text-sm text-[#43544C] leading-relaxed">{n.body}</p>
                    <div className="font-mono-tech text-[11px] text-[#4F6259] tabular-nums">
                      {formatDateTime(n.created_at)}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 sm:pl-2">
                  {n.reference_type === "report" && n.reference_id && (
                    <Link
                      href={`/issues/${n.reference_id}`}
                      className="tactile-pill-sm inline-flex items-center gap-1.5 rounded-full bg-white text-[#0A0F0D] hover:bg-[#D6EE30] px-3.5 py-1.5 text-xs font-extrabold"
                    >
                      <span>Buka Laporan</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  )}
                  {unread && (
                    <Button size="sm" variant="ghost" onClick={() => markRead(n.id)}>
                      Tandai Dibaca
                    </Button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </DashboardShell>
  );
}
