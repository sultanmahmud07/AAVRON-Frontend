"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RotateCcw, AlertTriangle } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Runtime error caught:", error);
  }, [error]);

  return (
    <div className="min-h-[70vh] bg-[#fafafa] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full text-center space-y-6 bg-white rounded-xl p-8 sm:p-10 border border-gray-200 shadow-sm">
        <div className="w-16 h-16 rounded-full bg-red-50 border border-red-200 flex items-center justify-center mx-auto text-red-600">
          <AlertTriangle className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <span className="text-xs uppercase tracking-[0.25em] font-bold text-red-600">
            System Notification
          </span>
          <h1 className="text-2xl font-bold text-neutral-900">
            Something went wrong
          </h1>
          <p className="text-xs text-neutral-600 leading-relaxed">
            We encountered an unexpected issue while loading this page. Please try
            refreshing or return to our shop.
          </p>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
          <button
            type="button"
            onClick={() => reset()}
            className="px-6 py-3 bg-[#3b0305] hover:bg-[#52080b] text-white font-bold text-xs uppercase tracking-wider rounded transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Try Again</span>
          </button>
          <Link
            href="/"
            className="px-6 py-3 bg-white hover:bg-neutral-100 text-neutral-900 font-semibold text-xs uppercase tracking-wider rounded border border-neutral-800 transition-colors"
          >
            Go to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
