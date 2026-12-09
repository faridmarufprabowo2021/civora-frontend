"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { PublicNavbar } from "@/components/civora/PublicNavbar";
import { KineticButton } from "@/components/ui/primitives";
import { HandwrittenNote, HighlightMarker, TactileReveal } from "@/components/ui/tactile-motion";
import { useAuth } from "@/components/providers/AuthProvider";

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const filledSteps =
    (fullName.trim().length > 1 ? 1 : 0) +
    (email.includes("@") ? 1 : 0) +
    (password.length >= 6 ? 1 : 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await register({ full_name: fullName, email, phone, password });
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mendaftar");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F1] paper-editorial-grid">
      <PublicNavbar />

      <main
        id="main-content"
        className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
      >
        <TactileReveal className="lg:col-span-5">
          <aside className="hero-forest-grid rounded-[1.5rem] border-2 border-[#0A0F0D] shadow-[5px_5px_0px_#0A0F0D] text-[#F3F6F2] p-7 sm:p-8 space-y-6">
            <div className="w-12 h-12 rounded-2xl bg-[#D6EE30] text-[#0A0F0D] border-2 border-[#0A0F0D] flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="space-y-2">
              <HandwrittenNote tone="dark">1 akun, semua fitur terbuka</HandwrittenNote>
              <h2 className="font-display text-2xl font-extrabold text-[#F3F6F2] leading-snug">
                Bergerak Bersama Warga Semarang
              </h2>
              <p className="text-xs sm:text-sm text-[#B4C7BE]">
                Lapor isu berpeta, dukung usulan warga, dan ikut kegiatan relawan terverifikasi.
              </p>
            </div>
            <ul className="space-y-2.5 pt-3 border-t border-white/15 text-xs text-[#F3F6F2]/90">
              {[
                "Lapor masalah berpeta plus cek duplikat 400m",
                "Vote usulan pembangunan CIVORA Voice",
                "Daftar relawan dan pantau jam kontribusi",
              ].map((b) => (
                <li key={b} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#D6EE30] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
            <div className="pt-2 space-y-2">
              <div className="flex justify-between font-mono-tech text-[11px] text-[#D6EE30] tabular-nums">
                <span>Kelengkapan Formulir</span>
                <span>{filledSteps}/3 siap</span>
              </div>
              <div className="h-2.5 rounded-full bg-white/15 border border-white/25 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#D6EE30] transition-all duration-500"
                  style={{ width: `${Math.max(10, (filledSteps / 3) * 100)}%` }}
                />
              </div>
            </div>
          </aside>
        </TactileReveal>

        <TactileReveal delay={0.08} className="lg:col-span-7">
          <section className="tactile-card bg-white p-7 sm:p-10 space-y-6">
            <div className="space-y-1.5">
              <div className="font-mono-tech text-xs font-bold uppercase tracking-wider text-[#145C43]">
                Pendaftaran Akun Sipil
              </div>
              <h1 className="font-display text-3xl font-extrabold tracking-[-0.025em] text-[#0A0F0D]">
                Daftar Akun <HighlightMarker immediate rotate={-1}>Warga &amp; Relawan</HighlightMarker>
              </h1>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-2xl border-2 border-[#B82D2D] bg-[#FBECEC] px-4 py-3 text-xs font-bold text-[#B82D2D]"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="reg-name" className="text-xs font-bold text-[#0A0F0D] block">
                  Nama Lengkap
                </label>
                <input
                  id="reg-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Nama lengkap Anda"
                  className="w-full h-12 px-4 rounded-xl border-2 border-[#0A0F0D]/25 bg-[#F4F6F1] text-sm text-[#0A0F0D] focus:bg-white focus:border-[#0A0F0D] transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="reg-email" className="text-xs font-bold text-[#0A0F0D] block">
                  Alamat Email
                </label>
                <input
                  id="reg-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.id"
                  className="w-full h-12 px-4 rounded-xl border-2 border-[#0A0F0D]/25 bg-[#F4F6F1] text-sm text-[#0A0F0D] focus:bg-white focus:border-[#0A0F0D] transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="reg-phone" className="text-xs font-bold text-[#0A0F0D] block">
                  Nomor Telepon (Opsional)
                </label>
                <input
                  id="reg-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0812..."
                  className="w-full h-12 px-4 rounded-xl border-2 border-[#0A0F0D]/25 bg-[#F4F6F1] text-sm text-[#0A0F0D] focus:bg-white focus:border-[#0A0F0D] transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="reg-password" className="text-xs font-bold text-[#0A0F0D] block">
                  Kata Sandi (minimal 6 karakter)
                </label>
                <input
                  id="reg-password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full h-12 px-4 rounded-xl border-2 border-[#0A0F0D]/25 bg-[#F4F6F1] text-sm text-[#0A0F0D] focus:bg-white focus:border-[#0A0F0D] transition-colors"
                />
              </div>

              <KineticButton
                type="submit"
                disabled={loading}
                label={loading ? "Mendaftarkan..." : "Daftar Sekarang"}
                tone="primary"
                size="lg"
                className="w-full"
              />
            </form>

            <p className="text-xs text-center text-[#4F6259]">
              Sudah punya akun?{" "}
              <Link href="/login" className="civic-studio-link font-bold text-[#145C43]">
                Masuk di sini
              </Link>
            </p>
          </section>
        </TactileReveal>
      </main>
    </div>
  );
}
