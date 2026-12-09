"use client";

import React, { useEffect, useState } from "react";
import { ReactLenis, useLenis } from "lenis/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "lenis/dist/lenis.css";

let gsapRegistered = false;

function ensureGsapScrollTrigger() {
  if (typeof window !== "undefined" && !gsapRegistered) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.ticker.lagSmoothing(0);
    gsapRegistered = true;
  }
}

function LenisGsapBridge() {
  useLenis(() => {
    ScrollTrigger.update();
  });

  useEffect(() => {
    ensureGsapScrollTrigger();
    const timer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 250);
    return () => window.clearTimeout(timer);
  }, []);

  return null;
}

export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    ensureGsapScrollTrigger();
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  if (reducedMotion) {
    return <>{children}</>;
  }

  return (
    <ReactLenis
      root
      options={{
        autoRaf: true,
        lerp: 0.14,
        wheelMultiplier: 1.0,
        smoothWheel: true,
        allowNestedScroll: true,
        anchors: true,
        prevent: (node) =>
          Boolean(node.closest(".leaflet-container, dialog, [data-lenis-prevent]")),
      }}
    >
      <LenisGsapBridge />
      {children}
    </ReactLenis>
  );
}
