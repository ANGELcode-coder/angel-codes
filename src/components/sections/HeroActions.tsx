"use client";

import { ArrowRight, Download } from "lucide-react";

export function HeroActions() {
  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 80;
    window.scrollTo({ top, behavior: "smooth" });
  };

  return (
    <>
      <button
        type="button"
        className="inline-flex items-center gap-2 h-11 px-5 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors cursor-pointer"
        onClick={() => scrollTo("projects")}
      >
        View Projects
        <ArrowRight className="w-4 h-4" />
      </button>
      <button
        type="button"
        className="inline-flex items-center gap-2 h-11 px-5 rounded-lg border border-border bg-card text-foreground font-medium hover:border-primary/40 transition-colors cursor-pointer"
        onClick={() => scrollTo("resume")}
      >
        <Download className="w-4 h-4" />
        Resume
      </button>
    </>
  );
}
