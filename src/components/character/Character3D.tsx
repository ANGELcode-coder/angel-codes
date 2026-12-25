"use client";

import dynamic from "next/dynamic";
import { useSyncExternalStore } from "react";
import { CharacterFallback } from "@/components/character/CharacterFallback";
import type { CharacterViewProps } from "@/components/character/characterTypes";
import { cn } from "@/lib/utils";

const CharacterCanvas = dynamic(() => import("@/components/character/CharacterCanvas"), {
  ssr: false,
  loading: () => <div className="h-full w-full" />,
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

  return (
    <div
      className={cn(
        "relative",
        variant === "hero" ? "h-full w-full" : "h-[168px] w-[120px] md:h-[196px] md:w-[140px]",
        className
      )}
    >
      {webgl ? (
        <CharacterCanvas variant={variant} {...props} />
      ) : (
        <CharacterFallback variant={variant} {...props} />
      )}
    </div>
  );
}
