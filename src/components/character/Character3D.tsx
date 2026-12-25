"use client";

import dynamic from "next/dynamic";
import { useSyncExternalStore } from "react";
import { CharacterFallback } from "@/components/character/CharacterFallback";
import type { CharacterViewProps } from "@/components/character/characterTypes";
import { cn } from "@/lib/utils";

const HeroCanvas = dynamic(() => import("@/components/character/CharacterCanvas"), {
  ssr: false,
  loading: () => <CharacterFallback variant="hero" pose="walk" />,
});

const CompanionCanvas = dynamic(() => import("@/components/character/CharacterCanvas"), {
  ssr: false,
  loading: () => <CharacterFallback variant="companion" pose="walk" />,
});

function detectWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      canvas.getContext("webgl") || canvas.getContext("experimental-webgl")
    );
  } catch {
    return false;
  }
}

function subscribe() {
  return () => {};
}

function getWebGLSnapshot() {
  return detectWebGL();
}

function getServerWebGLSnapshot() {
  return false;
}

export function Character3D({
  className,
  variant = "hero",
  ...props
}: CharacterViewProps) {
  const webgl = useSyncExternalStore(
    subscribe,
    getWebGLSnapshot,
    getServerWebGLSnapshot
  );
  const CanvasView = variant === "companion" ? CompanionCanvas : HeroCanvas;

  return (
    <div
      className={cn(
        "relative",
        variant === "hero" ? "h-full w-full" : "h-[168px] w-[120px] md:h-[196px] md:w-[140px]",
        className
      )}
    >
      {webgl ? (
        <CanvasView variant={variant} {...props} />
      ) : (
        <CharacterFallback variant={variant} {...props} />
      )}
    </div>
  );
}
