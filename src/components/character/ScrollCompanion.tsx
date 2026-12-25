"use client";

import { useEffect, useState } from "react";
import { DeveloperCharacter } from "@/components/character/DeveloperCharacter";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

export function ScrollCompanion() {
  const reducedMotion = usePrefersReducedMotion();
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const update = () => {
      const max = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      const next = Math.min(Math.max(window.scrollY / max, 0), 1);
      setProgress(next);
      const nearBottom =
        window.innerHeight + window.scrollY >
        document.documentElement.scrollHeight - 220;
      setVisible(window.scrollY > window.innerHeight * 0.35 && !nearBottom);
      setIsMobile(window.innerWidth < 768);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const top = isMobile
    ? undefined
    : reducedMotion
      ? "6.5rem"
      : `calc(5.25rem + ${progress * 58}vh)`;
  const strideDeg = reducedMotion ? 0 : Math.sin(progress * Math.PI * 18) * 18;

  return (
    <div
      className="pointer-events-none fixed z-30 left-0.5 md:left-2 max-md:bottom-24 max-md:left-2"
      style={{
        top,
        opacity: visible ? 0.96 : 0,
        transition: reducedMotion ? undefined : "opacity 200ms ease",
      }}
      aria-hidden="true"
    >
      <DeveloperCharacter
        size="companion"
        pose={reducedMotion ? "stand" : "walk"}
        walking={false}
        scrollWalk={!reducedMotion}
        strideDeg={strideDeg}
      />
    </div>
  );
}
