"use client";

import React, { useEffect, useState } from "react";
import { BRAND } from "@/lib/constants";
import { MessageSquareText, ArrowUp } from "lucide-react";

export function FloatingActions() {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowTop(window.scrollY > 280);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="fixed bottom-5 right-4 sm:right-6 z-40 flex flex-col items-center gap-2.5 print:hidden">
      {/* Vibrant red floating chat button matching reference theme */}
      <a
        href={BRAND.contact.whatsappLink}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with ARVYNO Concierge on WhatsApp"
        title="Chat on WhatsApp"
        className="w-12 h-12 rounded-full bg-[#e11d2e] hover:bg-[#c81423] text-white shadow-[0_6px_20px_rgba(225,29,46,0.45)] flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95"
      >
        <MessageSquareText className="w-5 h-5 fill-white/15" />
      </a>

      {/* Scroll-to-top arrow button matching bottom-right arrow in reference */}
      <button
        type="button"
        onClick={scrollToTop}
        aria-label="Scroll to top"
        title="Back to top"
        className={`w-9 h-9 rounded-full bg-[#2a0304]/90 hover:bg-[#3b0305] text-white border border-white/20 shadow-md flex items-center justify-center transition-all duration-200 cursor-pointer ${
          showTop
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 translate-y-2 pointer-events-none"
        }`}
      >
        <ArrowUp className="w-4 h-4" />
      </button>
    </div>
  );
}

