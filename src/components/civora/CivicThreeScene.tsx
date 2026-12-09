"use client";

import React from "react";
import dynamic from "next/dynamic";
import type { CivicStageProps } from "./CivicThreeStage";

const CivicThreeStageInner = dynamic(() => import("./CivicThreeStage"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[430px] sm:h-[500px] rounded-[1.6rem] border-2 border-[#0A0F0D] bg-[#132F27] shadow-[6px_6px_0px_#040D0A] flex flex-col items-center justify-center gap-3 text-[#B4C7BE]">
      <span className="w-8 h-8 rounded-full border-2 border-[#D6EE30] border-t-transparent animate-spin" />
      <span className="font-mono-tech text-xs text-[#D6EE30]">
        Memuat Panggung 3D Kota Semarang...
      </span>
    </div>
  ),
});

export function CivicThreeScene(props: CivicStageProps) {
  return <CivicThreeStageInner {...props} />;
}
