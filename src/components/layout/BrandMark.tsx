import Image from "next/image";
import { cn } from "@/lib/utils";

interface BrandMarkProps {
  className?: string;
  compact?: boolean;
}

export function BrandMark({ className, compact = false }: BrandMarkProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <Image
        src="/brand/angel-codes-emblem.png"
        alt=""
        width={40}
        height={40}
        className={cn(
          "h-10 w-10 object-contain drop-shadow-[0_1px_1px_rgba(79,70,229,0.7)] dark:drop-shadow-none",
          compact ? "sm:h-9 sm:w-9" : "md:h-10 md:w-10"
        )}
        priority
      />
      <span className="text-[1.15rem] font-semibold tracking-tight leading-none md:text-[1.3rem]">
        <span className="text-foreground">Angel</span>
        <span className="text-primary">.Codes</span>
      </span>
    </span>
  );
}
