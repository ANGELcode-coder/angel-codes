import type { ElementType } from "react";
import {
  Cloud,
  Code2,
  Database,
  Layout,
  Server,
  Smartphone,
  Sparkles,
  Wrench,
  Webhook,
  Wallet,
  FlaskConical,
  PenTool,
} from "lucide-react";
import { SectionWrapper } from "@/components/ui/SectionWrapper";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { FadeIn } from "@/components/ui/FadeIn";
import { capabilities, skillCategories } from "@/lib/data";
import { services, type Service } from "@/lib/data.community";

const SKILL_ICONS = {
  code: Code2,
  layout: Layout,
  server: Server,
  database: Database,
  smartphone: Smartphone,
  sparkles: Sparkles,
  cloud: Cloud,
  wrench: Wrench,
} as const;

const SERVICE_ICONS: Record<Service["icon"], ElementType> = {
  code: Code2,
  api: Webhook,
  database: Wallet,
  mobile: Smartphone,
  test: FlaskConical,
  write: PenTool,
  design: PenTool,
};

const featuredServices = services.filter((service) =>
  ["fullstack", "apis", "databases", "fintech", "testing", "documentation"].includes(
    service.id
  )
);

export function Skills() {
  return (
    <SectionWrapper id="skills" className="bg-muted/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          title="Skills"
          subtitle="The stack, capabilities, and services I bring to a team"
        />

        <FadeIn className="mb-8" y={12} duration={0.35} amount={0.2}>
          <div className="rounded-2xl border border-border bg-card px-5 py-5 sm:px-6">
            <div className="mb-3 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-foreground">MERN Stack</h3>
              <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
            </div>
            <p className="mb-4 text-sm text-muted-foreground">
              MongoDB, Express.js, React, and Node.js for full-stack product work.
            </p>
            <div className="flex flex-wrap gap-2">
              {["MERN Stack", "MongoDB", "Express.js", "React", "Node.js"].map((skill) => (
                <span
                  key={skill}
                  className="px-2.5 py-1 rounded-md text-xs text-primary border border-primary/25 bg-primary/10"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </FadeIn>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-16">
          {skillCategories.map((category, i) => {
            const Icon = SKILL_ICONS[category.icon];
            return (
              <FadeIn
                key={category.title}
                className="card-lift p-5 rounded-xl bg-card border border-border"
                delay={i * 0.04}
                duration={0.4}
                y={16}
                amount={0.2}
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <h3 className="text-sm font-semibold text-foreground">{category.title}</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {category.skills.map((skill) => (
                    <span
                      key={skill}
                      className="px-2.5 py-1 rounded-md text-xs text-muted-foreground border border-border bg-muted/60"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </FadeIn>
            );
          })}
        </div>

        <div className="mb-16">
          <h3 className="text-xl font-semibold text-foreground mb-2">What I build</h3>
          <p className="text-muted-foreground mb-6 max-w-2xl">
            End-to-end delivery across APIs, data, identity, and production systems.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {capabilities.slice(0, 6).map((item, i) => (
              <FadeIn
                key={item.label}
                className="card-lift p-5 rounded-xl bg-card border border-border"
                delay={i * 0.04}
                duration={0.4}
                y={16}
                amount={0.2}
              >
                <h4 className="font-semibold text-foreground mb-1.5">{item.label}</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.detail}</p>
              </FadeIn>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-xl font-semibold text-foreground mb-2">Services</h3>
          <p className="text-muted-foreground mb-6 max-w-2xl">
            Focused engagements for product teams that need reliable software, not a long menu.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {featuredServices.map((service, i) => {
              const Icon = SERVICE_ICONS[service.icon];
              return (
                <FadeIn
                  key={service.id}
                  className="card-lift p-6 rounded-xl bg-card border border-border flex flex-col"
                  delay={i * 0.04}
                  duration={0.4}
                  y={16}
                  amount={0.2}
                >
                  <div className="w-10 h-10 rounded-lg bg-accent/10 text-accent flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h4 className="font-semibold text-foreground mb-2">{service.title}</h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">{service.summary}</p>
                </FadeIn>
              );
            })}
          </div>
        </div>
      </div>
    </SectionWrapper>
  );
}
