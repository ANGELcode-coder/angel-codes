"use client";

import { motion } from "framer-motion";
import { SectionWrapper } from "@/components/ui/SectionWrapper";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { TechBadge } from "@/components/ui/TechBadge";
import { experiences } from "@/lib/data";

export function Experience() {
  return (
    <SectionWrapper id="experience">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          title="Experience"
          subtitle="Roles across consulting, banking, freelance work, and study"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-5xl mx-auto">
          {experiences.map((exp, i) => (
            <motion.article
              key={`${exp.company}-${exp.title}`}
              className="card-lift p-6 rounded-xl bg-card border border-border"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: i * 0.05, duration: 0.4 }}
            >
              <p className="text-xs font-semibold uppercase tracking-wider text-primary mb-2">
                {exp.period}
              </p>
              <h3 className="text-lg font-semibold text-foreground">{exp.title}</h3>
              <p className="text-sm text-muted-foreground mb-4">
                {exp.company}
                {"location" in exp && exp.location ? ` · ${exp.location}` : null}
              </p>

              <ul className="space-y-2 mb-4">
                {exp.achievements.map((achievement) => (
                  <li
                    key={achievement}
                    className="text-sm text-foreground/90 leading-relaxed flex items-start gap-2"
                  >
                    <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 rounded-full bg-accent shrink-0" />
                    {achievement}
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap gap-1.5">
                {exp.technologies.map((tech) => (
                  <TechBadge key={tech} name={tech} />
                ))}
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </SectionWrapper>
  );
}
