"use client";

import React, { useState } from "react";
import { Send, CheckCircle2 } from "lucide-react";

export function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubmitted(true);
      setEmail("");
    }
  };

  return (
    <section className="py-12 sm:py-16 bg-[#fafafa] border-t border-gray-200">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="bg-[#3b0305] text-white rounded-xl p-8 sm:p-12 space-y-5 shadow-lg">
          <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-white/80">
            ARVYNO Members Club
          </p>

          <div className="space-y-2 max-w-xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              GET EXCLUSIVE DROP ALERTS
            </h2>
            <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
              Be the first to know about new seasonal arrivals, restocks, and
              special offers across Bangladesh.
            </p>
          </div>

          {submitted ? (
            <div className="max-w-md mx-auto p-3.5 bg-white/15 border border-white/25 rounded-md text-white flex items-center justify-center gap-2 text-sm">
              <CheckCircle2 className="w-5 h-5 text-white" />
              <span>Welcome to ARVYNO. You&apos;re subscribed!</span>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="max-w-md mx-auto flex flex-col sm:flex-row gap-2.5"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="flex-1 bg-white text-neutral-900 placeholder-neutral-400 rounded-md px-4 py-3 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-white/40"
              />
              <button
                type="submit"
                className="px-6 py-3 bg-white hover:bg-neutral-100 text-[#3b0305] font-bold text-xs uppercase tracking-wider rounded-md transition-colors flex items-center justify-center gap-2 flex-shrink-0 cursor-pointer"
              >
                <span>Subscribe</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
