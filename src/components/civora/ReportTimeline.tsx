import React from "react";
import { CheckCircle2, Clock, ShieldCheck } from "lucide-react";
import { StatusBadge } from "@/components/ui/primitives";
import { formatDateTime } from "@/lib/format";
import { ReportStatusLog } from "@/lib/types";

export function ReportTimeline({ logs }: { logs: ReportStatusLog[] }) {
  if (!logs || logs.length === 0) {
    return <p className="text-sm text-[#4F6259]">Belum ada riwayat perubahan status.</p>;
  }

  return (
    <ol className="relative border-l-2 border-[#0A0F0D] ml-3 space-y-5">
      {logs.map((log, idx) => {
        const isLast = idx === logs.length - 1;
        return (
          <li key={log.id} className="ml-6">
            <span
              className={`absolute -left-[12px] flex items-center justify-center w-6 h-6 rounded-full border-2 border-[#0A0F0D] ${
                log.to_status === "resolved"
                  ? "bg-[#112822] text-[#D6EE30]"
                  : isLast
                  ? "bg-[#D6EE30] text-[#0A0F0D]"
                  : "bg-white text-[#0A0F0D]"
              }`}
            >
              {log.to_status === "resolved" ? (
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </span>
            <div className="tactile-card-sm p-4 sm:p-5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <StatusBadge status={log.to_status} />
                <span className="font-mono-tech text-xs text-[#4F6259] tabular-nums">
                  {formatDateTime(log.created_at)}
                </span>
              </div>
              <p className="text-sm text-[#0A0F0D] leading-relaxed">{log.note}</p>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#4F6259]">
                <span>Oleh: {log.actor_user?.full_name || "Sistem"}</span>
                {log.actor_org && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#EEF7E0] border border-[#0A0F0D]/25 text-[#0A0F0D] px-2.5 py-0.5 font-bold">
                    <ShieldCheck className="w-3 h-3 text-[#145C43]" aria-hidden="true" />
                    {log.actor_org.name}
                  </span>
                )}
              </div>
              {log.evidence_url && (
                <div className="pt-1.5">
                  <img
                    src={log.evidence_url}
                    alt="Bukti penyelesaian"
                    width={400}
                    height={144}
                    className="w-full max-w-sm h-36 object-cover rounded-xl border-2 border-[#0A0F0D]"
                  />
                </div>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
