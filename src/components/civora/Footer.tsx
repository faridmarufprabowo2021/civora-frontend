import React from "react";
import Link from "next/link";
import { CivoraMark } from "@/components/civora/CivoraMark";

export function Footer() {
  return (
    <footer className="relative bg-[#062119] text-[#F3F6F2] border-t-2 border-[#0A0F0D] overflow-hidden mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-10 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/12">
          <div className="md:col-span-5 space-y-4">
            <Link href="/" className="inline-flex items-center gap-3 group">
              <CivoraMark dark className="w-10 h-10 transition-transform group-hover:-rotate-3" />
              <div>
                <div className="font-display font-extrabold text-xl tracking-tight text-[#F3F6F2]">
                  CIVORA
                </div>
                <div className="text-xs text-[#B4C7BE]">Connected Civic Ecosystem</div>
              </div>
            </Link>

            <p className="text-sm text-[#B4C7BE] leading-relaxed max-w-sm">
              Menghubungkan warga, komunitas, kampus, dan mitra instansi dari laporan peta
              terverifikasi sampai bukti aksi Before/After yang terbuka diaudit.
            </p>

            <p className="font-hand text-2xl text-[#D6EE30] pt-1">
              dari laporan warga, jadi aksi nyata bareng-bareng.
            </p>
          </div>

          <nav aria-label="Ekosistem modul" className="md:col-span-3 space-y-3">
            <div className="font-mono-tech text-xs font-bold uppercase tracking-wider text-[#D6EE30]">
              Ekosistem
            </div>
            <ul className="space-y-2.5 text-sm text-[#F3F6F2]/85">
              <li>
                <Link href="/issues" className="hover:text-[#D6EE30] transition-colors">
                  CIVORA Report (Peta &amp; Isu)
                </Link>
              </li>
              <li>
                <Link href="/community" className="hover:text-[#D6EE30] transition-colors">
                  CIVORA Action Network
                </Link>
              </li>
              <li>
                <Link href="/voice" className="hover:text-[#D6EE30] transition-colors">
                  CIVORA Voice (Aspirasi)
                </Link>
              </li>
              <li>
                <Link href="/services" className="hover:text-[#D6EE30] transition-colors">
                  CIVORA Service (Direktori)
                </Link>
              </li>
              <li>
                <Link href="/transparency" className="hover:text-[#D6EE30] transition-colors">
                  Transparansi &amp; Insight
                </Link>
              </li>
            </ul>
          </nav>

          <div className="md:col-span-4 space-y-3">
            <div className="font-mono-tech text-xs font-bold uppercase tracking-wider text-[#D6EE30]">
              Tata Kelola &amp; Akses
            </div>
            <ul className="space-y-2.5 text-sm text-[#F3F6F2]/85">
              <li>
                <Link href="/about" className="hover:text-[#D6EE30] transition-colors">
                  Tentang &amp; Prinsip Tata Kelola
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#D6EE30] transition-colors">
                  Portal Masuk &amp; Akun Demo 1-Klik
                </Link>
              </li>
              <li>
                <Link href="/dashboard/reports/new" className="hover:text-[#D6EE30] transition-colors">
                  Kirim Laporan Isu Baru
                </Link>
              </li>
            </ul>
            <p className="text-xs text-[#B4C7BE]/90 leading-relaxed pt-2">
              Entitas bertanda <strong>Simulasi Pilot</strong> memakai skenario Kota Semarang untuk
              evaluasi Techcomfest 2027 dan tidak mengklaim integrasi API resmi instansi tanpa
              kemitraan terverifikasi.
            </p>
          </div>
        </div>

        <div className="pt-6 flex flex-wrap items-center justify-between gap-3 text-xs text-[#B4C7BE]">
          <span>© 2027 CIVORA — Connected Civic Ecosystem</span>
          <span className="font-mono-tech">Techcomfest 2027 · Pilot Kota Semarang</span>
        </div>
      </div>

      {/* Signature monumental edge-to-edge watermark wordmark */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none overflow-hidden leading-[0.78] -mb-4 sm:-mb-7 text-center"
      >
        <span className="font-display font-extrabold tracking-[-0.05em] text-[24vw] sm:text-[21vw] text-[#D6EE30]/[0.06] block">
          CIVORA
        </span>
      </div>
    </footer>
  );
}
