import React from "react";

interface BrandLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
}

/**
 * Condensed geometric wordmark matching the reference theme's bold triangle-cut typography.
 */
export function BrandLogo({ className = "", size = "md" }: BrandLogoProps) {
  const textSize =
    size === "sm"
      ? "text-2xl"
      : size === "lg"
        ? "text-3xl sm:text-4xl"
        : "text-2xl sm:text-3xl";

  const iconSize =
    size === "sm"
      ? "w-5 h-5"
      : size === "lg"
        ? "w-7 h-7 sm:w-8 sm:h-8"
        : "w-6 h-6 sm:w-7 sm:h-7";

  return (
    <span
      className={`inline-flex items-center font-display font-bold uppercase tracking-[0.06em] text-white select-none leading-none ${textSize} ${className}`}
      aria-label="ARVYNO"
    >
      {/* Geometric A peak emblem */}
      <svg
        viewBox="0 0 28 28"
        fill="none"
        className={`${iconSize} mr-0.5 -mt-0.5 flex-shrink-0`}
        aria-hidden="true"
      >
        <path
          d="M14 2L26 25H19.8L14 13.5L8.2 25H2L14 2Z"
          fill="currentColor"
        />
        <path d="M14 15.5L18.2 25H9.8L14 15.5Z" fill="currentColor" opacity="0.45" />
      </svg>
      <span>RVYNO</span>
    </span>
  );
}

