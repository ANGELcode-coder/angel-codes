"use client";

import { motion } from "framer-motion";
import { featuredTech } from "@/lib/data";
import {
  SiReact, SiNextdotjs, SiTypescript, SiPython,
  SiTailwindcss, SiDocker, SiGit, SiPostgresql,
  SiNodedotjs, SiVercel,
} from "react-icons/si";
import { FaJava } from "react-icons/fa";

const iconMap: Record<string, React.ElementType> = {
  SiReact, SiNextdotjs, SiTypescript, FaJava,
  SiPython, SiTailwindcss, SiDocker, SiGit,
  SiPostgresql, SiNodedotjs, SiVercel,
};

export function FeaturedTech() {
  return (
    <section className="py-10 md:py-14 relative" aria-label="Primary stack">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="text-sm font-medium text-muted-foreground text-center mb-8">
          Primary stack
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 md:gap-6">
          {featuredTech.map((tech, i) => {
            const Icon = iconMap[tech.icon];
            return (
              <motion.div
                key={tech.name}
                className="flex flex-col items-center gap-2"
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ delay: i * 0.03, duration: 0.3 }}
              >
                <div className="card-lift w-12 h-12 rounded-xl bg-card border border-border flex items-center justify-center">
                  {Icon && (
                    <Icon className="w-5 h-5 text-muted-foreground" />
                  )}
                </div>
                <span className="text-xs text-muted-foreground">
                  {tech.name}
                </span>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
