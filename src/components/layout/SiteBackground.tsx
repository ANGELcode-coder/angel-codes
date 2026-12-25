import Image from "next/image";

function LaptopMotif({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 280 180"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <rect x="28" y="18" width="224" height="128" rx="12" stroke="currentColor" strokeWidth="6" />
      <rect x="44" y="34" width="192" height="96" rx="6" fill="currentColor" fillOpacity="0.12" />
      <path d="M58 58h78M58 76h112M58 94h64" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
      <path d="M18 150h244c8 0 12 10 4 16H14c-8-6-4-16 4-16Z" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="5" />
    </svg>
  );
}

function TerminalMotif({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 260 170"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <rect x="10" y="12" width="240" height="146" rx="16" stroke="currentColor" strokeWidth="6" />
      <circle cx="36" cy="36" r="6" fill="currentColor" />
      <circle cx="56" cy="36" r="6" fill="currentColor" fillOpacity="0.55" />
      <circle cx="76" cy="36" r="6" fill="currentColor" fillOpacity="0.3" />
      <path d="M34 72l22 16-22 16" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M70 104h78" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
      <path d="M34 128h140" stroke="currentColor" strokeWidth="5" strokeLinecap="round" opacity="0.55" />
    </svg>
  );
}

function CloudNodesMotif({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 280 180"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M78 118c-22 0-38-16-38-36 0-18 13-33 31-36 6-20 24-34 46-34 24 0 44 16 50 38 4-2 9-3 14-3 20 0 36 16 36 36 0 20-16 36-36 36H78Z"
        stroke="currentColor"
        strokeWidth="6"
      />
      <circle cx="58" cy="148" r="10" fill="currentColor" />
      <circle cx="140" cy="156" r="10" fill="currentColor" />
      <circle cx="222" cy="146" r="10" fill="currentColor" />
      <path d="M68 148h62M150 154l62-8" stroke="currentColor" strokeWidth="4" />
    </svg>
  );
}

export function SiteBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 select-none overflow-hidden"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_12%_8%,color-mix(in_oklab,var(--primary)_10%,transparent),transparent_62%),radial-gradient(ellipse_55%_40%_at_92%_18%,color-mix(in_oklab,var(--accent)_9%,transparent),transparent_68%),radial-gradient(ellipse_50%_40%_at_70%_88%,color-mix(in_oklab,var(--primary)_8%,transparent),transparent_70%)] dark:bg-[radial-gradient(ellipse_70%_50%_at_12%_8%,color-mix(in_oklab,var(--primary)_16%,transparent),transparent_62%),radial-gradient(ellipse_55%_40%_at_92%_18%,color-mix(in_oklab,var(--accent)_12%,transparent),transparent_68%),radial-gradient(ellipse_50%_40%_at_70%_88%,color-mix(in_oklab,var(--primary)_12%,transparent),transparent_70%)]" />

      <div className="absolute -left-10 top-24 h-56 w-56 overflow-hidden rounded-full opacity-[0.09] mix-blend-multiply dark:opacity-[0.12] dark:mix-blend-soft-light md:h-72 md:w-72">
        <Image
          src="/photos/headshot-blazer.jpg"
          alt=""
          fill
          sizes="288px"
          className="object-cover object-[center_18%] grayscale-[0.25] brightness-110 contrast-90"
        />
        <div className="absolute inset-0 bg-[radial-gradient(circle,transparent_42%,var(--background)_78%)]" />
      </div>

      <div className="absolute -right-8 top-[38%] h-52 w-52 overflow-hidden rounded-full opacity-[0.08] mix-blend-multiply dark:opacity-[0.11] dark:mix-blend-soft-light md:h-64 md:w-64">
        <Image
          src="/photos/angel-aws-headshot.jpg"
          alt=""
          fill
          sizes="256px"
          className="object-cover object-center grayscale-[0.2] brightness-110 contrast-90"
        />
        <div className="absolute inset-0 bg-[radial-gradient(circle,transparent_40%,var(--background)_76%)]" />
      </div>

      <div className="absolute bottom-16 left-[8%] hidden h-44 w-44 overflow-hidden rounded-full opacity-[0.07] mix-blend-multiply dark:opacity-[0.10] dark:mix-blend-soft-light lg:block">
        <Image
          src="/photos/aws-community-day.jpg"
          alt=""
          fill
          sizes="176px"
          className="object-cover object-[center_20%] grayscale-[0.3] brightness-110 contrast-90"
        />
        <div className="absolute inset-0 bg-[radial-gradient(circle,transparent_38%,var(--background)_78%)]" />
      </div>

      <LaptopMotif className="absolute right-[3%] top-20 hidden h-28 w-44 text-primary opacity-[0.10] dark:text-indigo-200 dark:opacity-[0.14] md:block md:h-36 md:w-56" />
      <TerminalMotif className="absolute right-[4%] top-[58%] hidden h-24 w-40 text-accent opacity-[0.09] dark:text-orange-200 dark:opacity-[0.12] md:block md:h-32 md:w-52" />
      <CloudNodesMotif className="absolute bottom-16 right-[8%] hidden h-24 w-40 text-primary opacity-[0.09] dark:text-indigo-200 dark:opacity-[0.13] md:block md:h-32 md:w-52" />
    </div>
  );
}
