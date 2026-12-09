"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Lock, Mail, ShieldCheck } from "lucide-react";
import { PublicNavbar } from "@/components/civora/PublicNavbar";
import { KineticButton } from "@/components/ui/primitives";
import { FloatingSticker, HandwrittenNote, HighlightMarker, TactileReveal } from "@/components/ui/tactile-motion";
import { useAuth } from "@/components/providers/AuthProvider";

const DEMO_ACCOUNTS = [
  {
    roleTag: "Citizen",
    label: "Warga & Relawan",
    email: "warga@civora.id",
    desc: "Buat laporan berpeta, dukung usulan CIVORA Voice, daftar relawan.",
  },
  {
    roleTag: "Community",
    label: "Pengurus Komunitas (Verified)",
    email: "komunitas@civora.id",
    desc: "Inisiasi aksi di Action Network & unggah bukti Before/After.",
  },
  {
    roleTag: "Authority",
    label: "Mitra Instansi (Simulasi)",
    email: "dinas@civora.id",
    desc: "Terima eskalasi laporan, perbarui progres, dan tanggapi usulan.",
  },
  {
    roleTag: "Admin",
    label: "Administrator Platform",
    email: "admin@civora.id",
    desc: "Verifikasi organisasi baru, moderasi laporan & klasifikasi jalur.",
  },
];

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submitLogin = async (targetEmail: string, targetPass: string) => {
    setError(null);
    setLoading(true);
    try {
      await login(targetEmail, targetPass);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal masuk");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitLogin(email, password);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F1] paper-editorial-grid">
      <PublicNavbar />

      <main
        id="main-content"
        className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
      >
        <TactileReveal className="lg:col-span-6 relative">
          <FloatingSticker
            tone="lime"
            rotate={-6}
            className="hidden sm:inline-flex absolute -top-3.5 -left-3 z-20"
          >
            Gratis untuk warga
          </FloatingSticker>
          <FloatingSticker
            tone="white"
            rotate={4}
            className="hidden sm:inline-flex absolute -bottom-3.5 right-6 z-20"
          >
            Progres tersimpan aman
          </FloatingSticker>
          <section className="tactile-card bg-white p-7 sm:p-10 space-y-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#EEF7E0] border border-[#0A0F0D] px-3 py-1 text-xs font-bold text-[#0A0F0D]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#145C43]" aria-hidden="true" />
                Portal Akses Ekosistem CIVORA
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-[#0A0F0D]">
                Masuk ke <HighlightMarker immediate rotate={-1}>Ruang Kerja</HighlightMarker>
              </h1>
              <p className="text-xs sm:text-sm text-[#43544C]">
                Kelola laporan berpeta, daftar relawan, atau pantau progres aksi wilayah.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-2xl border-2 border-[#B82D2D] bg-[#FBECEC] px-4 py-3 text-xs font-bold text-[#B82D2D]"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-1.5">
                <label htmlFor="login-email" className="text-xs font-bold text-[#0A0F0D] block">
                  Alamat Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#4F6259] absolute left-4 top-1/2 -translate-y-1/2" aria-hidden="true" />
                  <input
                    id="login-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.id"
                    className="w-full h-12 pl-11 pr-4 rounded-xl border-2 border-[#0A0F0D]/25 bg-[#F4F6F1] text-sm text-[#0A0F0D] focus:bg-white focus:border-[#0A0F0D] transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="login-password" className="text-xs font-bold text-[#0A0F0D] block">
                  Kata Sandi
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#4F6259] absolute left-4 top-1/2 -translate-y-1/2" aria-hidden="true" />
                  <input
                    id="login-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan kata sandi"
                    className="w-full h-12 pl-11 pr-4 rounded-xl border-2 border-[#0A0F0D]/25 bg-[#F4F6F1] text-sm text-[#0A0F0D] focus:bg-white focus:border-[#0A0F0D] transition-colors"
                  />
                </div>
              </div>

              <KineticButton
                type="submit"
                disabled={loading}
                label={loading ? "Memverifikasi sesi..." : "Masuk ke Ruang Kerja"}
                tone="primary"
                size="lg"
                className="w-full"
              />
            </form>

            <p className="text-xs text-center text-[#4F6259] pt-2">
              Belum memiliki akun warga?{" "}
              <Link href="/register" className="civic-studio-link font-bold text-[#145C43]">
                Daftar Sekarang
              </Link>
            </p>
          </section>
        </TactileReveal>

        <TactileReveal delay={0.08} className="lg:col-span-6">
          <aside className="hero-forest-grid rounded-[1.5rem] border-2 border-[#0A0F0D] shadow-[5px_5px_0px_#0A0F0D] text-[#F3F6F2] p-7 sm:p-9 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/15 pb-5">
              <div className="space-y-1">
                <HandwrittenNote tone="dark">langsung klik aja buat tes peran</HandwrittenNote>
                <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#F3F6F2]">
                  Akun Demo Multi-Role (1 Klik)
                </h2>
              </div>
              <span className="font-mono-tech rounded-full bg-[#D6EE30] text-[#0A0F0D] border-2 border-[#0A0F0D] px-3 py-1 text-xs font-extrabold tabular-nums">
                Pass: civora2027
              </span>
            </div>

            <div className="space-y-2.5">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  disabled={loading}
                  onClick={() => submitLogin(acc.email, "civora2027")}
                  className="group w-full text-left p-4 rounded-2xl bg-[#193830] border-2 border-white/15 hover:bg-[#D6EE30] hover:border-[#0A0F0D] hover:text-[#0A0F0D] transition-all duration-150"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-extrabold flex items-center gap-2">
                      <span className="font-mono-tech rounded-full bg-[#D6EE30] text-[#0A0F0D] group-hover:bg-[#112822] group-hover:text-[#D6EE30] border border-[#0A0F0D] px-2.5 py-0.5 text-[10px] font-extrabold uppercase">
                        {acc.roleTag}
                      </span>
                      <span>{acc.label}</span>
                    </span>
                    <span className="font-mono-tech text-xs text-[#D6EE30] group-hover:text-[#0A0F0D] inline-flex items-center gap-1 font-bold">
                      {acc.email}
                      <ArrowRight
                        className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                  <p className="text-xs text-[#B4C7BE] group-hover:text-[#0A0F0D]/80 mt-1.5 leading-relaxed">
                    {acc.desc}
                  </p>
                </button>
              ))}
            </div>
          </aside>
        </TactileReveal>
      </main>
    </div>
  );
}
