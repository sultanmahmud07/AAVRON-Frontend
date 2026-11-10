import Link from "next/link";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[75vh] bg-[#fafafa] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full text-center space-y-6 bg-white rounded-xl p-8 sm:p-10 border border-gray-200 shadow-sm">
        <div className="w-16 h-16 rounded-full bg-[#3b0305]/10 border border-[#3b0305]/20 flex items-center justify-center mx-auto text-[#3b0305]">
          <Compass className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <span className="text-xs uppercase tracking-[0.25em] font-bold text-[#3b0305]">
            404 Error
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900">
            Page Not Found
          </h1>
          <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
            The product or page you are looking for is unavailable or has been
            moved.
          </p>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/"
            className="px-6 py-3 bg-[#3b0305] hover:bg-[#52080b] text-white font-bold text-xs uppercase tracking-wider rounded transition-colors"
          >
            Return Home
          </Link>
          <Link
            href="/products"
            className="px-6 py-3 bg-white hover:bg-neutral-900 text-neutral-900 hover:text-white font-semibold text-xs uppercase tracking-wider rounded border border-neutral-800 transition-colors"
          >
            Browse All Items
          </Link>
        </div>
      </div>
    </div>
  );
}
