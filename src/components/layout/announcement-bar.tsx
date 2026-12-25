"use client";

import React, { useState } from "react";
import { ANNOUNCEMENT_MESSAGE } from "@/lib/constants";
import { X } from "lucide-react";

export function AnnouncementBar({
  text = ANNOUNCEMENT_MESSAGE,
  enabled = true,
}: {
  text?: string;
  enabled?: boolean;
}) {
  const [isVisible, setIsVisible] = useState(true);

  if (!enabled || !isVisible || !text) return null;

  return (
    <div
      data-announcement-bar
      className="relative bg-[#280203] border-b border-white/10 text-[11px] font-medium tracking-wider text-white/90 py-1.5 px-4 uppercase text-center overflow-hidden z-50 print:hidden"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-center gap-2">
        <span className="truncate">{text}</span>
      </div>
      <button
        onClick={() => setIsVisible(false)}
        aria-label="Dismiss announcement"
        className="absolute right-3 top-1/2 -translate-y-1/2 text-white/60 hover:text-white transition-colors p-1 cursor-pointer"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
