import React from "react";

export default function Loading() {
  return (
    <div className="min-h-[70vh] bg-white flex flex-col items-center justify-center space-y-4">
      <div className="relative w-11 h-11">
        <div className="absolute inset-0 rounded-full border-2 border-gray-200" />
        <div className="absolute inset-0 rounded-full border-2 border-[#3b0305] border-t-transparent animate-spin" />
      </div>
      <p className="text-xs uppercase tracking-[0.25em] font-bold text-[#3b0305]">
        Loading ARVYNO...
      </p>
    </div>
  );
}
