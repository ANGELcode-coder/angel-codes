"use client";

import { motion } from "framer-motion";
import { SectionWrapper } from "@/components/ui/SectionWrapper";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ArrowUpRight } from "lucide-react";
import { SiGithub } from "react-icons/si";
import { Button } from "@/components/ui/button";
import { openSourceRepos } from "@/lib/data";
import { GITHUB_URL } from "@/lib/site";

export function GitHubSection() {
  return (
    <SectionWrapper id="github" className="bg-muted/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          title="GitHub"
          subtitle="Selected public repositories you can read, run, or contribute to"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
          {openSourceRepos.map((repo, i) => (
            <motion.a
              key={repo.name}
              href={repo.url}
              target="_blank"
              rel="noopener noreferrer"
              className="card-lift p-5 rounded-xl bg-card border border-border group block"
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: i * 0.04, duration: 0.35 }}
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2 min-w-0">
                  <SiGithub className="w-4 h-4 text-primary flex-shrink-0" />
                  <span className="text-sm font-medium text-foreground group-hover:text-primary transition-colors truncate">
                    {repo.name}
                  </span>
                </div>
                <ArrowUpRight className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
              </div>
              <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                {repo.description}
              </p>
              {repo.language !== "—" && (
                <span className="text-xs text-muted-foreground">{repo.language}</span>
              )}
            </motion.a>
          ))}
        </div>

        <div className="text-center">
          <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
            <Button variant="neon" className="gap-2 h-11 px-5">
              <SiGithub className="w-4 h-4" />
              View all repositories
            </Button>
          </a>
        </div>
      </div>
    </SectionWrapper>
  );
}
