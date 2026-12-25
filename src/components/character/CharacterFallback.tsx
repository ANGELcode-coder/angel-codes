import { cn } from "@/lib/utils";
import type { CharacterViewProps } from "@/components/character/characterTypes";

export function CharacterFallback({
  pose = "stand",
  showChair = false,
  variant = "hero",
  className,
}: CharacterViewProps) {
  const sitting = pose === "sit" || pose === "welcome";
  const welcoming = pose === "welcome";
  const hero = variant === "hero";

  return (
    <div
      className={cn(
        "relative mx-auto select-none",
        hero ? "h-full w-full" : "h-[168px] w-[120px]",
        className
      )}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 220 280"
        className={cn(
          "absolute",
          hero
            ? "bottom-2 left-1/2 h-[92%] w-auto -translate-x-1/2"
            : "inset-0 h-full w-full"
        )}
        fill="none"
      >
        <ellipse cx="110" cy="258" rx="54" ry="8" fill="rgba(24,24,27,0.16)" />
        {showChair && (
          <>
            <rect x="148" y="108" width="14" height="88" rx="7" fill="#E11D48" />
            <rect x="58" y="168" width="108" height="16" rx="8" fill="#4F46E5" />
            <rect x="66" y="182" width="10" height="58" rx="5" fill="#3730A3" />
            <rect x="148" y="182" width="10" height="58" rx="5" fill="#3730A3" />
          </>
        )}
        {sitting ? (
          <>
            <rect x="68" y="168" width="36" height="12" rx="6" fill="#1F2937" />
            <rect x="116" y="168" width="36" height="12" rx="6" fill="#111827" />
            <rect x="68" y="178" width="12" height="42" rx="6" fill="#1F2937" />
            <rect x="140" y="178" width="12" height="42" rx="6" fill="#111827" />
            <rect x="62" y="214" width="24" height="10" rx="5" fill="#F4F1EA" />
            <rect x="134" y="214" width="24" height="10" rx="5" fill="#F4F1EA" />
          </>
        ) : (
          <>
            <rect x="86" y="168" width="16" height="62" rx="8" fill="#1F2937" />
            <rect x="118" y="168" width="16" height="62" rx="8" fill="#111827" />
            <rect x="80" y="224" width="26" height="12" rx="6" fill="#F4F1EA" />
            <rect x="114" y="224" width="26" height="12" rx="6" fill="#F4F1EA" />
          </>
        )}
        <rect x="70" y="108" width="80" height="70" rx="24" fill="#6B3F2A" />
        <path d="M86 118c8 10 40 10 48 0" stroke="#543222" strokeWidth="8" strokeLinecap="round" />
        <circle cx="78" cy="128" r="12" fill="#F3F0EA" />
        <circle cx="142" cy="128" r="12" fill="#F3F0EA" />
        {welcoming ? (
          <>
            <path d="M74 132c-22-8-34-22-36-36" stroke="#6B3F2A" strokeWidth="16" strokeLinecap="round" />
            <path d="M146 132c22-8 34-22 36-36" stroke="#543222" strokeWidth="16" strokeLinecap="round" />
            <circle cx="36" cy="92" r="9" fill="#8F5538" />
            <circle cx="184" cy="92" r="9" fill="#8F5538" />
          </>
        ) : (
          <>
            <rect x="52" y="118" width="18" height="54" rx="9" fill="#6B3F2A" />
            <rect x="150" y="118" width="18" height="54" rx="9" fill="#543222" />
            <circle cx="61" cy="176" r="8" fill="#8F5538" />
            <circle cx="159" cy="176" r="8" fill="#8F5538" />
          </>
        )}
        <circle cx="110" cy="70" r="42" fill="#3A2418" />
        <circle cx="78" cy="58" r="14" fill="#3A2418" />
        <circle cx="142" cy="58" r="14" fill="#3A2418" />
        <circle cx="110" cy="42" r="16" fill="#4A2E1E" />
        <circle cx="110" cy="80" r="28" fill="#8F5538" />
        <path d="M96 58c4 16 4 28 2 40" stroke="#3A2418" strokeWidth="5" strokeLinecap="round" />
        <path d="M124 58c-4 16-4 28-2 40" stroke="#3A2418" strokeWidth="5" strokeLinecap="round" />
        <circle cx="100" cy="80" r="4" fill="#1A120E" />
        <circle cx="120" cy="80" r="4" fill="#1A120E" />
        <circle cx="84" cy="86" r="2.2" fill="#E8C872" />
        <circle cx="136" cy="86" r="2.2" fill="#E8C872" />
        <path d="M100 94c6 6 14 6 20 0" stroke="#7A4030" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    </div>
  );
}
