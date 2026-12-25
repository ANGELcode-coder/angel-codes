"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";

export type CharacterPose = "stand" | "walk" | "sit" | "welcome";

interface DeveloperCharacterProps {
  pose?: CharacterPose;
  walking?: boolean;
  scrollWalk?: boolean;
  showChair?: boolean;
  className?: string;
  size?: "hero" | "companion";
  strideDeg?: number;
}

export function DeveloperCharacter({
  pose = "stand",
  walking = false,
  scrollWalk = false,
  showChair = false,
  className,
  size = "hero",
  strideDeg = 0,
}: DeveloperCharacterProps) {
  const sitting = pose === "sit" || pose === "welcome";
  const welcoming = pose === "welcome";
  const isWalking = walking || pose === "walk";

  return (
    <div
      className={cn(
        "developer-character relative select-none",
        size === "hero" ? "h-[220px] w-[160px] sm:h-[260px] sm:w-[190px]" : "h-[56px] w-[40px] md:h-[92px] md:w-[66px]",
        isWalking && "is-walking",
        scrollWalk && "is-scroll-walk",
        sitting && "is-sitting",
        welcoming && "is-welcoming",
        className
      )}
      style={{ ["--stride" as string]: `${strideDeg}deg` }}
      aria-hidden="true"
    >
      {showChair && (
        <svg viewBox="0 0 200 280" className="absolute inset-0 h-full w-full" fill="none">
          <ellipse cx="108" cy="252" rx="58" ry="8" fill="color-mix(in oklab, var(--foreground) 14%, transparent)" />
          <rect x="150" y="96" width="16" height="96" rx="7" fill="var(--accent)" />
          <rect x="54" y="168" width="112" height="16" rx="7" fill="var(--primary)" />
          <rect x="60" y="182" width="12" height="62" rx="5" fill="color-mix(in oklab, var(--primary) 70%, var(--foreground))" />
          <rect x="148" y="182" width="12" height="62" rx="5" fill="color-mix(in oklab, var(--primary) 70%, var(--foreground))" />
        </svg>
      )}

      <svg
        viewBox="0 0 200 280"
        className="absolute inset-0 h-full w-full overflow-visible"
        fill="none"
      >
        <g className="char-body">
          {sitting ? (
            <>
              <rect x="62" y="166" width="40" height="13" rx="6" fill="color-mix(in oklab, var(--primary) 50%, #1e1b4b)" />
              <rect x="108" y="166" width="40" height="13" rx="6" fill="color-mix(in oklab, var(--primary) 40%, #1e1b4b)" />
              <rect x="62" y="176" width="13" height="46" rx="6" fill="color-mix(in oklab, var(--primary) 55%, #1e1b4b)" />
              <rect x="135" y="176" width="13" height="46" rx="6" fill="color-mix(in oklab, var(--primary) 40%, #1e1b4b)" />
              <rect x="56" y="216" width="24" height="11" rx="5" fill="var(--accent)" />
              <rect x="130" y="216" width="24" height="11" rx="5" fill="color-mix(in oklab, var(--accent) 80%, var(--primary))" />
            </>
          ) : (
            <>
              <g className="char-leg char-leg-left">
                <rect x="78" y="168" width="16" height="62" rx="8" fill="color-mix(in oklab, var(--primary) 55%, #1e1b4b)" />
                <rect x="74" y="222" width="24" height="12" rx="5" fill="var(--accent)" />
              </g>
              <g className="char-leg char-leg-right">
                <rect x="106" y="168" width="16" height="62" rx="8" fill="color-mix(in oklab, var(--primary) 40%, #1e1b4b)" />
                <rect x="102" y="222" width="24" height="12" rx="5" fill="color-mix(in oklab, var(--accent) 80%, var(--primary))" />
              </g>
            </>
          )}

          <path
            d="M70 112c0-10 10-18 30-18s30 8 30 18v52c0 10-12 16-30 16s-30-6-30-16v-52Z"
            fill="var(--primary)"
          />
          <path
            d="M86 112h28v46c0 6-6 10-14 10s-14-4-14-10v-46Z"
            fill="var(--char-shirt)"
          />
          <path d="M97 118h6l4 28h-14l4-28Z" fill="var(--accent)" />
          <rect x="90" y="108" width="20" height="10" rx="4" fill="color-mix(in oklab, var(--primary) 40%, #312e81)" />

          {welcoming ? (
            <>
              <g>
                <path d="M70 124c-18-6-30-18-34-30" stroke="var(--primary)" strokeWidth="14" strokeLinecap="round" />
                <circle cx="34" cy="90" r="8" fill="#c6865a" />
              </g>
              <g>
                <path d="M130 124c18-6 30-18 34-30" stroke="color-mix(in oklab, var(--primary) 85%, var(--accent))" strokeWidth="14" strokeLinecap="round" />
                <circle cx="166" cy="90" r="8" fill="#c6865a" />
              </g>
            </>
          ) : sitting ? (
            <>
              <rect x="54" y="124" width="16" height="42" rx="8" fill="var(--primary)" />
              <rect x="130" y="124" width="16" height="42" rx="8" fill="color-mix(in oklab, var(--primary) 85%, var(--accent))" />
              <circle cx="62" cy="170" r="8" fill="#c6865a" />
              <circle cx="138" cy="170" r="8" fill="#c6865a" />
            </>
          ) : (
            <>
              <g className="char-arm char-arm-left">
                <rect x="52" y="116" width="16" height="54" rx="8" fill="var(--primary)" />
                <circle cx="60" cy="174" r="8" fill="#c6865a" />
              </g>
              <g className="char-arm char-arm-right">
                <rect x="132" y="116" width="16" height="54" rx="8" fill="color-mix(in oklab, var(--primary) 85%, var(--accent))" />
                <circle cx="140" cy="174" r="8" fill="#c6865a" />
              </g>
            </>
          )}
        </g>
      </svg>

      <div
        className={cn(
          "absolute left-1/2 -translate-x-1/2 overflow-hidden rounded-full border-[3px] border-primary bg-card shadow-sm",
          size === "hero"
            ? "top-[10px] h-[68px] w-[68px] sm:top-[12px] sm:h-[78px] sm:w-[78px]"
            : "top-[3px] h-[18px] w-[18px] border-2 md:top-[6px] md:h-[28px] md:w-[28px]"
        )}
      >
        <Image
          src="/photos/angel-aws-headshot.jpg"
          alt=""
          width={220}
          height={220}
          className="h-full w-full object-cover object-center"
          priority={size === "hero"}
        />
      </div>
    </div>
  );
}
