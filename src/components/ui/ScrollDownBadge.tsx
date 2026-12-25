"use client";

import { ArrowDown } from "lucide-react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { scrollToSection } from "@/lib/scroll";

export function ScrollDownBadge() {
  const reducedMotion = usePrefersReducedMotion();

  const scrollNext = () => {
    const next = document.getElementById("stats") ? "stats" : "about";
    scrollToSection(next);
  };

  return (
    <button
      type="button"
      onClick={scrollNext}
      className="scroll-down-badge group relative mt-1 inline-flex h-[4.75rem] w-[4.75rem] items-center justify-center rounded-full text-foreground cursor-pointer"
      aria-label="Scroll down to the next section"
    >
      <svg
        viewBox="0 0 120 120"
        className={`absolute inset-0 h-full w-full ${reducedMotion ? "" : "scroll-down-badge-spin"}`}
        aria-hidden="true"
      >
        <defs>
          <path
            id="scrollDownCircle"
            d="M60,60 m-42,0 a42,42 0 1,1 84,0 a42,42 0 1,1 -84,0"
          />
        </defs>
        <text className="fill-muted-foreground text-[11px] font-semibold tracking-[0.28em] uppercase">
          <textPath href="#scrollDownCircle">Scroll down · Scroll down · </textPath>
        </text>
      </svg>
      <span className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-primary shadow-sm transition-colors group-hover:border-primary/40">
        <ArrowDown className="h-4 w-4" />
      </span>
    </button>
  );
}
