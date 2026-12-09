"use client";

import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AnalyticsOverview } from "@/lib/types";
import { STATUS_LABELS } from "@/lib/format";

const CIVORA_TACTILE_COLORS = ["#112822", "#145C43", "#8FA814", "#185D7A", "#8F5106", "#4F6259"];

export function AnalyticsCharts({ data }: { data: AnalyticsOverview }) {
  const statusData = (data.by_status || []).map((s) => ({
    name: STATUS_LABELS[s.name as keyof typeof STATUS_LABELS] || s.name,
    count: s.count,
  }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="tactile-card-sm p-6 sm:p-7">
        <div className="mb-5">
          <h3 className="text-base font-extrabold text-[#0A0F0D]">Distribusi Laporan per Kategori</h3>
          <p className="text-xs text-[#4F6259]">
            Konsentrasi kebutuhan wilayah berdasarkan laporan yang tervalidasi.
          </p>
        </div>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data.by_category || []}
              layout="vertical"
              margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#D2DCD4" horizontal={false} />
              <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: "#4F6259" }} />
              <YAxis
                type="category"
                dataKey="name"
                width={150}
                tick={{ fontSize: 11, fill: "#0A0F0D" }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#FFFFFF",
                  borderColor: "#0A0F0D",
                  borderWidth: 2,
                  borderRadius: "14px",
                  boxShadow: "3px 3px 0px #0A0F0D",
                  fontSize: "12px",
                  color: "#0A0F0D",
                }}
              />
              <Bar dataKey="count" name="Jumlah Laporan" radius={[0, 8, 8, 0]} isAnimationActive={false}>
                {(data.by_category || []).map((_, index) => (
                  <Cell key={index} fill={CIVORA_TACTILE_COLORS[index % CIVORA_TACTILE_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="tactile-card-sm p-6 sm:p-7">
        <div className="mb-5">
          <h3 className="text-base font-extrabold text-[#0A0F0D]">Tren Laporan &amp; Penyelesaian</h3>
          <p className="text-xs text-[#4F6259]">
            Perbandingan laporan masuk dan penyelesaian kolaboratif per bulan.
          </p>
        </div>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data.monthly_trend || []}
              margin={{ top: 8, right: 16, left: -12, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#D2DCD4" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#4F6259" }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#4F6259" }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#FFFFFF",
                  borderColor: "#0A0F0D",
                  borderWidth: 2,
                  borderRadius: "14px",
                  boxShadow: "3px 3px 0px #0A0F0D",
                  fontSize: "12px",
                  color: "#0A0F0D",
                }}
              />
              <Legend wrapperStyle={{ fontSize: "12px", color: "#43544C" }} />
              <Bar dataKey="submitted" name="Laporan Masuk" fill="#112822" radius={[8, 8, 0, 0]} isAnimationActive={false} />
              <Bar dataKey="resolved" name="Selesai" fill="#145C43" radius={[8, 8, 0, 0]} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="lg:col-span-2 tactile-card-sm p-6">
        <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
          <div>
            <h3 className="text-base font-extrabold text-[#0A0F0D]">Spektrum Status Penanganan</h3>
            <p className="text-xs text-[#4F6259]">
              Distribusi terbuka laporan di jalur verifikasi, aksi komunitas, dan penyelesaian akhir.
            </p>
          </div>
          <span className="font-mono-tech text-xs font-bold rounded-full bg-[#D6EE30] text-[#0A0F0D] border border-[#0A0F0D] px-3 py-1 tabular-nums">
            Total {statusData.reduce((acc, i) => acc + i.count, 0)} laporan tercatat
          </span>
        </div>

        <div className="h-4 w-full rounded-full bg-[#EAF0E7] border-2 border-[#0A0F0D] overflow-hidden flex gap-0.5 p-0.5 mb-5">
          {statusData.map((item, idx) => {
            const total = Math.max(1, statusData.reduce((acc, s) => acc + s.count, 0));
            const pct = Math.max(4, (item.count / total) * 100);
            return (
              <div
                key={item.name}
                style={{
                  width: `${pct}%`,
                  backgroundColor: CIVORA_TACTILE_COLORS[idx % CIVORA_TACTILE_COLORS.length],
                }}
                title={`${item.name}: ${item.count}`}
                className="h-full rounded-full transition-all duration-700"
              />
            );
          })}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-y-4 gap-x-6 pt-2">
          {statusData.map((item, idx) => (
            <div key={item.name} className="space-y-1">
              <div className="inline-flex items-center gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-full border border-[#0A0F0D] shrink-0"
                  style={{ backgroundColor: CIVORA_TACTILE_COLORS[idx % CIVORA_TACTILE_COLORS.length] }}
                />
                <span className="font-display text-2xl font-extrabold text-[#0A0F0D] tabular-nums">
                  {item.count}
                </span>
              </div>
              <div className="text-xs text-[#4F6259] leading-snug">{item.name}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
