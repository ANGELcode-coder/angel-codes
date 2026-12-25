export function OpenForWorkBadge() {
  return (
    <div className="open-for-work-badge inline-flex items-center gap-2 mb-6 px-3 py-1.5 rounded-full text-sm text-foreground">
      <span className="relative flex h-2.5 w-2.5 shrink-0">
        <span className="open-for-work-dot absolute inline-flex h-full w-full rounded-full bg-accent/70" />
        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-accent" />
      </span>
      Open for Work
    </div>
  );
}
