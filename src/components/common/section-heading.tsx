import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface SectionHeadingProps {
  subtitle?: string;
  title: string;
  description?: string;
  viewAllHref?: string;
  viewAllLabel?: string;
  align?: "left" | "center";
}

export function SectionHeading({
  subtitle,
  title,
  description,
  viewAllHref,
  viewAllLabel = "Explore Collection",
  align = "left",
}: SectionHeadingProps) {
  return (
    <div
      className={`flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 ${
        align === "center" ? "text-center md:text-center items-center" : ""
      }`}
    >
      <div className="space-y-1 max-w-2xl">
        {subtitle && (
          <p className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#3b0305]">
            {subtitle}
          </p>
        )}
        <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-neutral-900">
          {title}
        </h2>
        {description && (
          <p className="text-xs md:text-sm text-neutral-600 leading-relaxed pt-0.5">
            {description}
          </p>
        )}
      </div>

      {viewAllHref && (
        <Link
          href={viewAllHref}
          className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#3b0305] hover:text-[#681014] group transition-colors flex-shrink-0"
        >
          <span>{viewAllLabel}</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
        </Link>
      )}
    </div>
  );
}
