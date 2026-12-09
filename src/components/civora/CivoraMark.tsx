import React from "react";

export function CivoraMark({
  className = "w-9 h-9",
  dark = false,
}: {
  className?: string;
  dark?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <rect
        x="1.5"
        y="1.5"
        width="37"
        height="37"
        rx="11"
        fill={dark ? "#D6EE30" : "#112822"}
        stroke="#0A0F0D"
        strokeWidth="2.5"
      />
      {/* Open civic loop ring */}
      <path
        d="M27.5 14.5A9.2 9.2 0 1 0 27.5 25.5"
        stroke={dark ? "#0A0F0D" : "#F3F6F2"}
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      {/* Coordinate action pin dot */}
      <circle
        cx="26.5"
        cy="20"
        r="3.8"
        fill={dark ? "#112822" : "#D6EE30"}
        stroke="#0A0F0D"
        strokeWidth="1.5"
      />
    </svg>
  );
}
