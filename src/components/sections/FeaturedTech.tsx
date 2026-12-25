import type { ElementType } from "react";
import { featuredTech, mernStack } from "@/lib/data";
import { FadeIn } from "@/components/ui/FadeIn";
import {
  SiReact, SiNextdotjs, SiTypescript, SiPython,
  SiTailwindcss, SiDocker, SiGit, SiPostgresql,
  SiNodedotjs, SiVercel, SiMongodb, SiExpress,
} from "react-icons/si";
import { FaJava } from "react-icons/fa";

const iconMap: Record<string, ElementType> = {
  SiReact, SiNextdotjs, SiTypescript, FaJava,
  SiPython, SiTailwindcss, SiDocker, SiGit,
  SiPostgresql, SiNodedotjs, SiVercel, SiMongodb, SiExpress,
};

export function FeaturedTech() {
  return (
    <section className="py-10 md:py-14 relative" aria-label="Primary stack">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="text-sm font-medium text-muted-foreground text-center mb-8">
          Primary stack
        </p>

        <FadeIn className="mb-8" y={10} duration={0.35} amount={0.3}>
          <div className="mx-auto max-w-3xl rounded-2xl border border-border bg-card px-4 py-5 sm:px-6">
            <div className="mb-4 flex items-center justify-center gap-2">
              <span className="h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
              <p className="text-sm font-semibold text-foreground">MERN Stack</p>
              <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
            </div>
            <div className="flex flex-wrap items-center justify-center gap-4 md:gap-6">
              {mernStack.map((tech) => {
                const Icon = iconMap[tech.icon];
                return (
                  <div key={tech.name} className="flex flex-col items-center gap-2">
                    <div className="card-lift w-12 h-12 rounded-xl bg-primary/10 border border-primary/25 flex items-center justify-center">
                      {Icon && (
                        <Icon className="w-5 h-5 text-primary" />
                      )}
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {tech.name}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </FadeIn>

        <div className="flex flex-wrap items-center justify-center gap-4 md:gap-6">
          {featuredTech
            .filter((tech) => !["MongoDB", "Express.js", "React", "Node.js"].includes(tech.name))
            .map((tech, i) => {
              const Icon = iconMap[tech.icon];
              return (
                <FadeIn
                  key={tech.name}
                  className="flex flex-col items-center gap-2"
                  delay={i * 0.03}
                  duration={0.3}
                  y={10}
                  amount={0.3}
                >
                  <div className="card-lift w-12 h-12 rounded-xl bg-card border border-border flex items-center justify-center">
                    {Icon && (
                      <Icon className="w-5 h-5 text-muted-foreground" />
                    )}
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {tech.name}
                  </span>
                </FadeIn>
              );
            })}
        </div>
      </div>
    </section>
  );
}
