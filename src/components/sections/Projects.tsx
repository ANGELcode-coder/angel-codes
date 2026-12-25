"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Monitor, ArrowUpRight } from "lucide-react";
import { SiGithub } from "react-icons/si";
import { SectionWrapper } from "@/components/ui/SectionWrapper";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { TechBadge } from "@/components/ui/TechBadge";
import { DemoModal } from "@/components/ui/DemoModal";
import {
  projects,
  archivedProjects,
  type Project,
  type ProjectStatus,
} from "@/lib/data";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const STATUS_META: Record<
  ProjectStatus,
  { label: string; badge: string; dot: string }
> = {
  shipped: {
    label: "Shipped",
    badge: "text-emerald-700 dark:text-emerald-400 border-emerald-500/30 bg-emerald-500/10",
    dot: "bg-emerald-500",
  },
  progress: {
    label: "In progress",
    badge: "text-amber-700 dark:text-amber-400 border-amber-500/30 bg-amber-500/10",
    dot: "bg-amber-500",
  },
  openSource: {
    label: "Open source",
    badge: "text-primary border-primary/30 bg-primary/10",
    dot: "bg-primary",
  },
  archive: {
    label: "Archived",
    badge: "text-muted-foreground border-border bg-muted",
    dot: "bg-muted-foreground",
  },
};

const FILTERS: Array<{ id: ProjectStatus | "all"; label: string }> = [
  { id: "all", label: "All" },
  { id: "shipped", label: "Shipped" },
  { id: "progress", label: "In progress" },
  { id: "openSource", label: "Open source" },
];

function StatusPill({ status }: { status: ProjectStatus }) {
  const meta = STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 h-6 px-2 rounded-full border text-xs font-medium",
        meta.badge
      )}
    >
      <span aria-hidden="true" className={cn("w-1.5 h-1.5 rounded-full", meta.dot)} />
      {meta.label}
    </span>
  );
}

function ProjectPreview({
  src,
  alt,
  sizes,
  priority = false,
  className,
}: {
  src?: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative aspect-video overflow-hidden rounded-xl border border-border bg-muted",
        className
      )}
    >
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-muted to-accent/10" />
      )}
    </div>
  );
}

function ProjectLinks({
  project,
  onOpenDemo,
}: {
  project: Project;
  onOpenDemo: (url: string, title: string) => void;
}) {
  if (!project.repo && !project.live) return null;
  return (
    <div className="flex items-center gap-4">
      {project.repo && (
        <a
          href={project.repo}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors"
        >
          <SiGithub className="w-3.5 h-3.5" />
          Source
        </a>
      )}
      {project.live && (
        <button
          onClick={() => onOpenDemo(project.live as string, project.title)}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors cursor-pointer"
        >
          <Monitor className="w-3.5 h-3.5" />
          Live demo
        </button>
      )}
    </div>
  );
}

function ProjectCard({
  project,
  index,
  onOpenDemo,
}: {
  project: Project;
  index: number;
  onOpenDemo: (url: string, title: string) => void;
}) {
  return (
    <motion.article
      className="card-lift group overflow-hidden h-full flex flex-col rounded-xl bg-card border border-border"
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ delay: index * 0.04, duration: 0.4 }}
    >
      <ProjectPreview
        src={project.screenshots?.[0]}
        alt={`${project.title} preview`}
        sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
        className="rounded-none border-0 border-b"
      />
      <div className="flex flex-1 flex-col p-6">
      <div className="flex items-start justify-between gap-3 mb-3">
        <h3 className="text-base font-semibold text-foreground group-hover:text-primary transition-colors">
          {project.title}
        </h3>
        <StatusPill status={project.status} />
      </div>

      <p className="text-sm text-muted-foreground mb-3">{project.tagline}</p>
      <p className="text-sm text-foreground/80 leading-relaxed mb-4 flex-1">
        {project.description}
      </p>

      {project.outcome && (
        <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
          {project.outcome}
        </p>
      )}

      <div className="flex flex-wrap gap-1.5 mb-4">
        {project.technologies.slice(0, 5).map((tech) => (
          <TechBadge key={tech} name={tech} />
        ))}
        {project.technologies.length > 5 && (
          <span className="text-xs text-muted-foreground self-center">
            +{project.technologies.length - 5}
          </span>
        )}
      </div>

      <ProjectLinks project={project} onOpenDemo={onOpenDemo} />
      </div>
    </motion.article>
  );
}

function FeaturedProject({
  project,
  onOpenDemo,
}: {
  project: Project;
  onOpenDemo: (url: string, title: string) => void;
}) {
  return (
    <motion.div
      className="group grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start overflow-hidden rounded-2xl border border-border bg-card p-6 md:p-8"
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45 }}
    >
      <ProjectPreview
        src={project.screenshots?.[0]}
        alt={`${project.title} preview`}
        sizes="(min-width: 1024px) 46vw, 100vw"
        priority
        className="w-full max-w-full"
      />

      <div className="space-y-5">
        <div>
          <div className="flex items-center gap-3 mb-3">
            <Badge variant="outline" className="h-6 px-2.5 text-primary border-primary/30 bg-primary/10">
              Flagship
            </Badge>
            <StatusPill status={project.status} />
          </div>
          <h3 className="text-2xl md:text-3xl font-semibold text-foreground">
            {project.title}
          </h3>
          <p className="text-muted-foreground text-sm mt-1">{project.tagline}</p>
        </div>

        <p className="text-foreground/85 leading-relaxed">{project.description}</p>

        {project.problem && (
          <div>
            <h4 className="text-sm font-semibold text-foreground mb-1.5">Problem</h4>
            <p className="text-sm text-muted-foreground leading-relaxed">{project.problem}</p>
          </div>
        )}

        {project.solution && (
          <div>
            <h4 className="text-sm font-semibold text-foreground mb-1.5">Solution</h4>
            <p className="text-sm text-muted-foreground leading-relaxed">{project.solution}</p>
          </div>
        )}

        {project.features && project.features.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold text-foreground mb-2">Key features</h4>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {project.features.slice(0, 6).map((feat) => (
                <li
                  key={feat}
                  className="text-sm text-muted-foreground flex items-start gap-2"
                >
                  <span
                    aria-hidden="true"
                    className="w-1.5 h-1.5 mt-1.5 rounded-full bg-primary flex-shrink-0"
                  />
                  {feat}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {project.technologies.map((tech) => (
            <TechBadge key={tech} name={tech} />
          ))}
        </div>

        <div className="flex flex-wrap gap-3 pt-1">
          {project.repo && (
            <a
              href={project.repo}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90"
            >
              <SiGithub className="w-4 h-4" />
              Source code
            </a>
          )}
          {project.live && (
            <button
              onClick={() => onOpenDemo(project.live as string, project.title)}
              className="inline-flex items-center gap-2 h-10 px-4 rounded-lg border border-border text-sm font-medium hover:border-primary/40 cursor-pointer"
            >
              <Monitor className="w-4 h-4" />
              Live demo
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export function Projects() {
  const [filter, setFilter] = useState<ProjectStatus | "all">("all");
  const [demoUrl, setDemoUrl] = useState<string | null>(null);
  const [demoTitle, setDemoTitle] = useState("");

  const openDemo = (url: string, title: string) => {
    setDemoUrl(url);
    setDemoTitle(title);
  };

  const featured = projects.find((p) => p.slug === "refugeeid");
  const rest = projects.filter((p) => p.slug !== "refugeeid");

  const counts = rest.reduce<Record<string, number>>((acc, p) => {
    acc[p.status] = (acc[p.status] || 0) + 1;
    return acc;
  }, {});

  const visible =
    filter === "all" ? rest : rest.filter((p) => p.status === filter);

  return (
    <>
      <SectionWrapper id="projects" className="bg-muted/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            title="Projects"
            subtitle="Shipped work, in-progress builds, and open-source repositories"
          />

          <div className="space-y-16">
            {featured && (
              <FeaturedProject project={featured} onOpenDemo={openDemo} />
            )}

            <div>
              <div className="flex flex-wrap justify-center gap-2 mb-10">
                {FILTERS.map((f) => {
                  const isActive = filter === f.id;
                  const count =
                    f.id === "all" ? rest.length : counts[f.id] || 0;
                  return (
                    <button
                      key={f.id}
                      onClick={() => setFilter(f.id)}
                      aria-pressed={isActive}
                      className={cn(
                        "px-4 py-2 rounded-full text-sm font-medium transition-colors cursor-pointer",
                        isActive
                          ? "bg-primary text-primary-foreground"
                          : "bg-card border border-border text-muted-foreground hover:text-foreground hover:border-primary/40"
                      )}
                    >
                      {f.label}
                      <span className={cn("ml-2", isActive ? "opacity-80" : "opacity-60")}>
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {visible.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {visible.map((project, i) => (
                    <ProjectCard
                      key={project.slug}
                      project={project}
                      index={i}
                      onOpenDemo={openDemo}
                    />
                  ))}
                </div>
              ) : (
                <p className="text-center text-muted-foreground text-sm py-12">
                  Nothing in this category yet.
                </p>
              )}
            </div>

            {archivedProjects.length > 0 && (
              <div>
                <div className="text-center mb-8">
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                    Archive
                  </h3>
                  <p className="text-sm text-muted-foreground max-w-xl mx-auto">
                    Earlier coursework and learning artefacts, listed for completeness.
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {archivedProjects.map((item, i) => (
                    <motion.a
                      key={item.title}
                      href={item.repo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="card-lift group overflow-hidden rounded-xl bg-card border border-border block"
                      initial={{ opacity: 0, y: 12 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ delay: i * 0.05, duration: 0.35 }}
                    >
                      <ProjectPreview
                        src={item.screenshot}
                        alt={`${item.title} preview`}
                        sizes="(min-width: 768px) 45vw, 100vw"
                        className="rounded-none border-0 border-b"
                      />
                      <div className="p-5">
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <h4 className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">
                          {item.title}
                        </h4>
                        <ArrowUpRight className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">
                        {item.description}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {item.technologies.map((tech) => (
                          <TechBadge key={tech} name={tech} />
                        ))}
                      </div>
                      </div>
                    </motion.a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </SectionWrapper>

      <DemoModal
        url={demoUrl || ""}
        title={demoTitle}
        open={!!demoUrl}
        onClose={() => setDemoUrl(null)}
      />
    </>
  );
}
