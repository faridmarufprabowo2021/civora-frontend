"use client";

import React from "react";
import {
  motion,
  MotionConfig,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";

export function CivicMotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

/**
 * Signature tilted electric-lime highlight marker inspired by editorial highlighter wipes.
 * Always pairs #D6EE30 surface with #0A0F0D dark ink (WCAG AAA 14.84:1).
 */
export function HighlightMarker({
  children,
  className = "",
  rotate = -1.4,
  delay = 0.12,
  immediate = false,
}: {
  children: React.ReactNode;
  className?: string;
  rotate?: number;
  delay?: number;
  immediate?: boolean;
}) {
  const reduced = useReducedMotion();

  return (
    <span className={`relative inline-block align-baseline mx-0.5 ${className}`}>
      <motion.span
        aria-hidden="true"
        initial={reduced ? { scaleX: 1, rotate } : { scaleX: 0, rotate }}
        {...(immediate
          ? { animate: { scaleX: 1, rotate } }
          : {
              whileInView: { scaleX: 1, rotate },
              viewport: { once: true, amount: 0.5 },
            })}
        transition={{
          duration: 0.45,
          delay,
          ease: [0.16, 1, 0.3, 1],
        }}
        style={{ transformOrigin: "0% 55%" }}
        className="absolute -inset-x-2 -inset-y-0.5 rounded-[10px] bg-[#D6EE30] border-2 border-[#0A0F0D] shadow-[3px_3px_0px_#0A0F0D] pointer-events-none"
      />
      <span className="relative z-10 text-[#0A0F0D] px-0.5">{children}</span>
    </span>
  );
}

/**
 * Handwritten Caveat editorial marginalia note with optional curved SVG arrow.
 */
export function HandwrittenNote({
  children,
  tone = "light",
  arrow,
  className = "",
}: {
  children: React.ReactNode;
  tone?: "light" | "dark";
  arrow?: "down-right" | "down-left" | "up-left" | "right";
  className?: string;
}) {
  const colorClass = tone === "dark" ? "text-[#D6EE30]" : "text-[#145C43]";

  return (
    <span
      className={`font-hand inline-flex items-center gap-1.5 text-[1.25rem] sm:text-[1.4rem] leading-tight tracking-normal ${colorClass} ${className}`}
    >
      {arrow === "up-left" && (
        <svg
          width="28"
          height="24"
          viewBox="0 0 28 24"
          fill="none"
          aria-hidden="true"
          className="shrink-0 -mt-1"
        >
          <path
            d="M25 20C17 20 10 15 6 4M6 4L12 6M6 4L3 10"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
      <span>{children}</span>
      {arrow === "down-right" && (
        <svg
          width="26"
          height="22"
          viewBox="0 0 26 22"
          fill="none"
          aria-hidden="true"
          className="shrink-0 translate-y-1"
        >
          <path
            d="M2 3C11 3 19 8 22 18M22 18L16 15M22 18L24 12"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
      {arrow === "down-left" && (
        <svg
          width="26"
          height="22"
          viewBox="0 0 26 22"
          fill="none"
          aria-hidden="true"
          className="shrink-0 translate-y-1"
        >
          <path
            d="M24 3C15 3 7 8 4 18M4 18L10 15M4 18L2 12"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
      {arrow === "right" && (
        <svg
          width="28"
          height="16"
          viewBox="0 0 28 16"
          fill="none"
          aria-hidden="true"
          className="shrink-0"
        >
          <path
            d="M2 10C10 6 18 6 25 8M25 8L20 4M25 8L20 12"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </span>
  );
}

/**
 * Tactile pastel icon tile with spring hover tilt + offset shadow pop.
 * Pairs with bold Lucide icons (strokeWidth 2.4).
 */
export function TactileIconTile({
  children,
  bgClass = "bg-[#D6EE30]",
  size = "md",
  className = "",
}: {
  children: React.ReactNode;
  bgClass?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const reduced = useReducedMotion();
  const sizes = {
    sm: "w-7 h-7 rounded-lg",
    md: "w-10 h-10 rounded-xl",
    lg: "w-14 h-14 rounded-2xl",
  };

  return (
    <motion.span
      whileHover={reduced ? undefined : { y: -2, rotate: -5, scale: 1.06 }}
      whileTap={reduced ? undefined : { y: 1, scale: 0.94 }}
      transition={{ type: "spring", stiffness: 420, damping: 22 }}
      className={`inline-flex items-center justify-center border-[1.75px] border-[#0A0F0D] shadow-[2px_2px_0px_#0A0F0D] text-[#0A0F0D] shrink-0 ${sizes[size]} ${bgClass} ${className}`}
    >
      {children}
    </motion.span>
  );
}

/**
 * Floating playful sticker pill for card edges (inspired by tactile editorial badges).
 */
export function FloatingSticker({
  children,
  tone = "lime",
  rotate = -5,
  className = "",
}: {
  children: React.ReactNode;
  tone?: "lime" | "dark" | "white";
  rotate?: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const tones = {
    lime: "bg-[#D6EE30] text-[#0A0F0D]",
    dark: "bg-[#112822] text-[#D6EE30]",
    white: "bg-white text-[#0A0F0D]",
  };

  return (
    <motion.span
      initial={reduced ? { rotate: 0 } : { opacity: 0, scale: 0.88, rotate }}
      animate={reduced ? { rotate: 0 } : { opacity: 1, scale: 1, rotate }}
      whileHover={reduced ? undefined : { scale: 1.06, rotate: 0 }}
      transition={{ type: "spring", stiffness: 360, damping: 24 }}
      className={`inline-flex items-center gap-1 rounded-full border-2 border-[#0A0F0D] shadow-[2.5px_2.5px_0px_#0A0F0D] px-3 py-1 text-[11px] font-extrabold whitespace-nowrap select-none ${tones[tone]} ${className}`}
    >
      {children}
    </motion.span>
  );
}

/**
 * Tactile card pinned with a translucent forest masking-tape strip at top center.
 */
export function TapedCard({
  children,
  className = "",
  tilt = -0.5,
}: {
  children: React.ReactNode;
  className?: string;
  tilt?: number;
}) {
  const reduced = useReducedMotion();

  return (
    <motion.div
      initial={reduced ? { opacity: 1 } : { opacity: 0, y: 16, rotate: tilt }}
      whileInView={reduced ? { opacity: 1 } : { opacity: 1, y: 0, rotate: tilt }}
      viewport={{ once: true, amount: 0.15 }}
      whileHover={reduced ? undefined : { rotate: 0, y: -3 }}
      transition={{ type: "spring", stiffness: 320, damping: 26 }}
      className={`relative rounded-[1.35rem] bg-white border-2 border-[#0A0F0D] shadow-[4px_4px_0px_#0A0F0D] ${className}`}
    >
      <span
        aria-hidden="true"
        className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-14 h-4 rounded-[3px] bg-[#145C43]/80 border border-[#0A0F0D]/40 -rotate-1 pointer-events-none"
      />
      {children}
    </motion.div>
  );
}

/**
 * Circular dashed-ring progress badge inspired by editorial achievement passports.
 */
export function CircularProgressBadge({
  current,
  total,
  label,
}: {
  current: number;
  total: number;
  label?: string;
}) {
  const safeTotal = Math.max(1, total);
  const ratio = Math.min(1, Math.max(0, current / safeTotal));
  const r = 46;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - ratio);

  return (
    <div className="relative w-32 h-32 flex items-center justify-center">
      <svg viewBox="0 0 112 112" className="w-full h-full -rotate-90">
        <circle
          cx="56"
          cy="56"
          r={r}
          fill="#FFFFFF"
          stroke="#0A0F0D"
          strokeWidth="3"
        />
        <circle
          cx="56"
          cy="56"
          r={r - 7}
          fill="none"
          stroke="#0A0F0D"
          strokeOpacity="0.22"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />
        <motion.circle
          cx="56"
          cy="56"
          r={r}
          fill="none"
          stroke="#112822"
          strokeWidth="5.5"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <div className="font-display font-extrabold text-2xl text-[#0A0F0D] leading-none tabular-nums">
          {current}
          <span className="text-sm font-bold text-[#4F6259]">/{total}</span>
        </div>
        {label && (
          <span className="font-mono-tech text-[10px] font-bold text-[#145C43] mt-1">
            {label}
          </span>
        )}
      </div>
    </div>
  );
}

/**
 * Tactile card with subtle resting tilt that springs upright on hover/focus.
 */
export function TiltedCard({
  children,
  tilt = -1.5,
  delay = 0,
  className = "",
  immediate = false,
}: {
  children: React.ReactNode;
  tilt?: number;
  delay?: number;
  className?: string;
  immediate?: boolean;
}) {
  const reduced = useReducedMotion();
  const restRotate = reduced ? 0 : tilt;

  return (
    <motion.div
      initial={reduced ? { opacity: 1 } : { opacity: 0, y: 20, rotate: restRotate }}
      {...(immediate
        ? { animate: { opacity: 1, y: 0, rotate: restRotate } }
        : {
            whileInView: { opacity: 1, y: 0, rotate: restRotate },
            viewport: { once: true, amount: 0.2 },
          })}
      whileHover={reduced ? undefined : { rotate: 0, y: -5, scale: 1.01 }}
      transition={{
        type: "spring",
        stiffness: 340,
        damping: 26,
        delay,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Clean Framer Motion reveal block for editorial sections & cards.
 */
export function TactileReveal({
  children,
  delay = 0,
  y = 18,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  const reduced = useReducedMotion();

  return (
    <motion.div
      initial={reduced ? { opacity: 1 } : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{
        duration: 0.44,
        delay,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Springy magnetic pull wrapper for focal hero & section CTA buttons.
 */
export function MagneticWrap({
  children,
  strength = 0.24,
  className = "inline-flex",
}: {
  children: React.ReactNode;
  strength?: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 280, damping: 20, mass: 0.4 });
  const springY = useSpring(y, { stiffness: 280, damping: 20, mass: 0.4 });

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || e.pointerType === "touch") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    x.set((e.clientX - cx) * strength);
    y.set((e.clientY - cy) * strength);
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{ x: springX, y: springY }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * 3D perspective pointer-tracking spring card for interactive showcase frames.
 */
export function PerspectiveTiltCard({
  children,
  maxDeg = 6,
  className = "",
}: {
  children: React.ReactNode;
  maxDeg?: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const spx = useSpring(px, { stiffness: 260, damping: 24 });
  const spy = useSpring(py, { stiffness: 260, damping: 24 });
  const rotateY = useTransform(spx, [-0.5, 0.5], [-maxDeg, maxDeg]);
  const rotateX = useTransform(spy, [-0.5, 0.5], [maxDeg, -maxDeg]);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || e.pointerType === "touch") return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / Math.max(1, r.width) - 0.5);
    py.set((e.clientY - r.top) / Math.max(1, r.height) - 0.5);
  };

  const onLeave = () => {
    px.set(0);
    py.set(0);
  };

  return (
    <div style={{ perspective: 1100 }} className={className}>
      <motion.div
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        style={reduced ? undefined : { rotateX, rotateY, transformStyle: "preserve-3d" }}
      >
        {children}
      </motion.div>
    </div>
  );
}
