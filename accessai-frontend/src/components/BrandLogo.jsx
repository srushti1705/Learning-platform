import React from "react";

/**
 * Unified LuminaLearn brand mark + wordmark.
 */
export default function BrandLogo({ size = "md", dark = true, showTagline = false }) {
  const iconSizes = {
    sm: "w-8 h-8 rounded-xl",
    md: "w-9 h-9 rounded-xl",
    lg: "w-11 h-11 rounded-2xl",
  };

  const textSizes = {
    sm: "text-lg",
    md: "text-xl md:text-2xl",
    lg: "text-2xl md:text-3xl",
  };

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${iconSizes[size]} bg-gradient-to-br from-primary via-teal-600 to-secondary flex items-center justify-center shadow-sm shadow-primary/20 text-white shrink-0`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3L19 7.5V16.5L12 21L5 16.5V7.5L12 3Z" />
          <path d="M12 8V16" />
          <path d="M8.5 10.5L12 8L15.5 10.5" />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`${textSizes[size]} font-extrabold font-headline tracking-tight ${
            dark ? "text-white" : "text-on-surface"
          }`}
        >
          Lumina<span className={dark ? "text-amber-400" : "text-primary"}>Learn</span>
        </span>
        {showTagline && (
          <span className={`text-[10px] font-semibold uppercase tracking-widest mt-0.5 ${dark ? "text-slate-400" : "text-on-surface-variant"}`}>
            Adaptive Studio
          </span>
        )}
      </div>
    </div>
  );
}
