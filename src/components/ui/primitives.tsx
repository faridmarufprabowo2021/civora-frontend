import React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  FileCheck2,
  Info,
  Send,
  ShieldAlert,
} from "lucide-react";
import { ACTIONABILITY_LABELS, STATUS_LABELS, URGENCY_LABELS } from "@/lib/format";
import { Actionability, ReportStatus } from "@/lib/types";

export function cn(...inputs: Array<string | false | null | undefined>) {
  return inputs.filter(Boolean).join(" ");
}

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger" | "accent";
export type ButtonSize = "sm" | "md" | "lg";

export function buttonClasses({
  variant = "primary",
  size = "md",
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}) {
  const base =
    "btn-editorial inline-flex items-center justify-center gap-2 font-bold whitespace-nowrap rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#145C43] disabled:opacity-50 disabled:pointer-events-none select-none";
  const variants: Record<ButtonVariant, string> = {
    primary:
      "tactile-btn bg-[#D6EE30] text-[#0A0F0D] hover:bg-[#C5DE1E]",
    secondary:
      "tactile-btn bg-[#112822] text-[#F3F6F2] hover:bg-[#193830]",
    accent:
      "tactile-btn bg-[#D6EE30] text-[#0A0F0D] hover:bg-[#C5DE1E]",
    outline:
      "tactile-pill-sm bg-white text-[#0A0F0D] hover:bg-[#EAF0E7]",
    ghost:
      "bg-transparent text-[#43544C] hover:text-[#0A0F0D] hover:bg-[#EAF0E7] border-2 border-transparent",
    danger:
      "tactile-btn bg-[#B82D2D] text-white hover:bg-[#992222]",
  };
  const sizes: Record<ButtonSize, string> = {
    sm: "min-h-9 px-4 text-xs",
    md: "min-h-11 px-5 text-sm",
    lg: "min-h-12 px-6 text-sm",
  };
  return cn(base, variants[variant], sizes[size], className);
}

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  type = "button",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClasses({ variant, size, className })}
      {...props}
    >
      {children}
    </button>
  );
}

export function KineticLink({
  href,
  label,
  tone = "primary",
  size = "md",
  className,
}: {
  href: string;
  label: string;
  tone?: "primary" | "dark" | "accent" | "light";
  size?: "md" | "lg";
  className?: string;
}) {
  const tones = {
    primary: "tactile-btn bg-[#D6EE30] text-[#0A0F0D] hover:bg-[#C5DE1E]",
    dark: "tactile-btn bg-[#112822] text-[#F3F6F2] hover:bg-[#193830]",
    accent: "tactile-btn bg-[#D6EE30] text-[#0A0F0D] hover:bg-[#C5DE1E]",
    light: "tactile-pill-sm bg-white text-[#0A0F0D] hover:bg-[#EAF0E7]",
  };
  const pad = size === "lg" ? "px-6 py-3 min-h-12 text-sm" : "px-4.5 py-2 min-h-10 text-xs sm:text-sm";

  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex items-center justify-center gap-2 rounded-full font-bold whitespace-nowrap",
        tones[tone],
        pad,
        className
      )}
    >
      <span>{label}</span>
      <ArrowRight
        className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
        aria-hidden="true"
      />
    </Link>
  );
}

export function KineticButton({
  label,
  onClick,
  type = "button",
  disabled,
  tone = "primary",
  size = "md",
  className,
}: {
  label: string;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
  tone?: "primary" | "dark" | "accent" | "light";
  size?: "md" | "lg";
  className?: string;
}) {
  const tones = {
    primary: "tactile-btn bg-[#D6EE30] text-[#0A0F0D] hover:bg-[#C5DE1E]",
    dark: "tactile-btn bg-[#112822] text-[#F3F6F2] hover:bg-[#193830]",
    accent: "tactile-btn bg-[#D6EE30] text-[#0A0F0D] hover:bg-[#C5DE1E]",
    light: "tactile-pill-sm bg-white text-[#0A0F0D] hover:bg-[#EAF0E7]",
  };
  const pad = size === "lg" ? "px-6 py-3 min-h-12 text-sm" : "px-4.5 py-2 min-h-10 text-xs sm:text-sm";

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "group inline-flex items-center justify-center gap-2 rounded-full font-bold whitespace-nowrap disabled:opacity-50 disabled:pointer-events-none",
        tones[tone],
        pad,
        className
      )}
    >
      <span>{label}</span>
      <ArrowRight
        className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
        aria-hidden="true"
      />
    </button>
  );
}

export function StudioSectionHead({
  label,
  meta,
  dark = false,
}: {
  index?: string;
  label: string;
  meta: string;
  dark?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-2 pb-3 border-b-2 text-xs sm:text-sm font-semibold",
        dark ? "border-white/15 text-[#B4C7BE]" : "border-[#0A0F0D]/15 text-[#43544C]"
      )}
    >
      <div className={cn("font-bold", dark ? "text-[#F3F6F2]" : "text-[#0A0F0D]")}>
        {label}
      </div>
      <div className="font-mono-tech text-xs tabular-nums">{meta}</div>
    </div>
  );
}

export function StatusBadge({ status }: { status: ReportStatus }) {
  const styles: Record<ReportStatus, { bg: string; text: string; icon: React.ReactNode }> = {
    submitted: {
      bg: "bg-[#F4F6F1] border-[#0A0F0D]/25",
      text: "text-[#43544C]",
      icon: <Send className="w-3 h-3" aria-hidden="true" />,
    },
    under_review: {
      bg: "bg-[#FDF4E4] border-[#8F5106]/40",
      text: "text-[#8F5106]",
      icon: <Clock className="w-3 h-3" aria-hidden="true" />,
    },
    verified: {
      bg: "bg-[#E7F5EE] border-[#146344]/40",
      text: "text-[#146344]",
      icon: <FileCheck2 className="w-3 h-3" aria-hidden="true" />,
    },
    forwarded_to_authority: {
      bg: "bg-[#EAF4F8] border-[#185D7A]/40",
      text: "text-[#185D7A]",
      icon: <Info className="w-3 h-3" aria-hidden="true" />,
    },
    in_progress: {
      bg: "bg-[#D6EE30] border-[#0A0F0D]",
      text: "text-[#0A0F0D]",
      icon: <Clock className="w-3 h-3" aria-hidden="true" />,
    },
    resolved: {
      bg: "bg-[#112822] border-[#0A0F0D]",
      text: "text-[#D6EE30]",
      icon: <CheckCircle2 className="w-3 h-3" aria-hidden="true" />,
    },
    rejected: {
      bg: "bg-[#FBECEC] border-[#B82D2D]/45",
      text: "text-[#B82D2D]",
      icon: <ShieldAlert className="w-3 h-3" aria-hidden="true" />,
    },
  };
  const cfg = styles[status] || styles.submitted;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border-[1.5px] px-2.5 py-0.5 text-xs font-bold whitespace-nowrap",
        cfg.bg,
        cfg.text
      )}
    >
      {cfg.icon}
      {STATUS_LABELS[status] || status}
    </span>
  );
}

export function ActionabilityBadge({ actionability }: { actionability: Actionability }) {
  if (actionability === "unclassified") return null;
  const map: Record<Exclude<Actionability, "unclassified">, string> = {
    community_solvable: "bg-[#E8F5EC] text-[#145C43] border-[#145C43]/35",
    hybrid: "bg-[#EEF7E0] text-[#0A0F0D] border-[#0A0F0D]/30",
    authority_only: "bg-[#EAF4F8] text-[#185D7A] border-[#185D7A]/35",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border-[1.5px] px-2.5 py-0.5 text-xs font-bold whitespace-nowrap",
        map[actionability]
      )}
    >
      {ACTIONABILITY_LABELS[actionability]}
    </span>
  );
}

export function UrgencyBadge({ urgency }: { urgency: string }) {
  const map: Record<string, string> = {
    low: "bg-[#F4F6F1] text-[#4F6259] border-[#D2DCD4]",
    medium: "bg-white text-[#0A0F0D] border-[#0A0F0D]/25",
    high: "bg-[#FDF4E4] text-[#8F5106] border-[#8F5106]/40",
    critical: "bg-[#FBECEC] text-[#B82D2D] border-[#B82D2D]/45 font-bold",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border-[1.5px] px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
        map[urgency] || map.medium
      )}
    >
      {urgency === "critical" && <AlertTriangle className="w-3 h-3" aria-hidden="true" />}
      Urgensi: {URGENCY_LABELS[urgency] || urgency}
    </span>
  );
}

export function SimulationBadge({ isSimulated }: { isSimulated?: boolean }) {
  if (!isSimulated) return null;
  return (
    <span
      title="Data percontohan untuk demonstrasi ekosistem CIVORA (bukan integrasi live instansi pemerintah)"
      className="font-mono-tech inline-flex items-center gap-1.5 rounded-full bg-[#EEF7E0] border-[1.5px] border-[#0A0F0D]/40 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#0A0F0D] whitespace-nowrap"
    >
      <span className="w-1.5 h-1.5 rounded-full bg-[#145C43]" />
      Simulasi Pilot
    </span>
  );
}

export function SimulationBanner({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={cn(
        "rounded-2xl border-2 border-[#0A0F0D] bg-[#EAF0E7] shadow-[3px_3px_0px_#0A0F0D] text-[#0A0F0D] flex items-center gap-2.5",
        compact ? "px-3.5 py-2 text-xs" : "px-4 py-2.5 text-xs sm:text-sm"
      )}
    >
      <span className="font-mono-tech inline-flex items-center rounded-full bg-[#112822] text-[#D6EE30] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider shrink-0">
        Pilot
      </span>
      <p className="leading-snug text-[#43544C]">
        <strong className="font-bold text-[#0A0F0D]">Transparansi Data Pilot:</strong>{" "}
        {compact
          ? "Skenario Kota Semarang (Techcomfest 2027), bukan API resmi instansi."
          : "Entitas Simulasi Pilot memakai skenario Kota Semarang (Techcomfest 2027), bukan integrasi API instansi aktif."}
      </p>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="tactile-card-sm p-8 sm:p-12 text-center flex flex-col items-center justify-center gap-3">
      {icon && (
        <div className="w-12 h-12 rounded-2xl bg-[#EEF7E0] border-2 border-[#0A0F0D] shadow-[2px_2px_0px_#0A0F0D] flex items-center justify-center text-[#0A0F0D]">
          {icon}
        </div>
      )}
      <h3 className="text-base font-extrabold text-[#0A0F0D]">{title}</h3>
      <p className="text-sm text-[#43544C] max-w-md">{description}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
