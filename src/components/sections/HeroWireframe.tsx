export function HeroWireframe() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute right-[-8%] top-10 -z-10 h-[220px] w-[220px] text-primary/15 dark:text-primary/20 sm:h-[300px] sm:w-[300px] lg:right-[-2%] lg:top-16 lg:h-[380px] lg:w-[380px]"
      viewBox="0 0 440 440"
      fill="none"
    >
      <g stroke="currentColor" strokeWidth="1.2">
        <polygon points="220,36 372,124 372,300 220,388 68,300 68,124" />
        <polygon points="220,92 324,152 324,272 220,332 116,272 116,152" />
        <path d="M220 36v56M372 124l-48 28M372 300l-48-28M220 388v-56M68 300l48-28M68 124l48 28" />
        <path d="M116 152h208M116 272h208M220 92v240" />
        <path d="M68 124l152 88 152-88M68 300l152-88 152 88" />
      </g>
      <g className="text-accent/25 dark:text-accent/30" stroke="currentColor" strokeWidth="1">
        <polygon points="318,58 392,98 392,178 318,218 244,178 244,98" />
      </g>
    </svg>
  );
}
