import { statistics } from "@/lib/data";
import { FadeIn } from "@/components/ui/FadeIn";

export function Statistics() {
  return (
    <section id="stats" className="py-12 md:py-16 relative" aria-label="Statistics">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-5">
          {statistics.map((stat, i) => (
            <FadeIn
              key={stat.label}
              className="card-lift text-center p-6 rounded-xl bg-card border border-border"
              delay={i * 0.05}
              duration={0.35}
              amount={0.3}
            >
              <div className="text-3xl md:text-4xl font-semibold text-primary tabular-nums mb-2">
                {stat.value}
                {stat.suffix}
              </div>
              <div className="text-sm text-muted-foreground">{stat.label}</div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
