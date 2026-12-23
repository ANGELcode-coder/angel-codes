"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { ArrowRight, Download, Mail, MapPin } from "lucide-react";
import { personalInfo, statistics } from "@/lib/data";
import { SiGithub, SiDevdotto } from "react-icons/si";
import { FaLinkedin } from "react-icons/fa";

const roles = [
  "Full-stack engineer",
  "Fintech & banking systems",
  "REST APIs & databases",
];

export function Hero() {
  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 80;
    window.scrollTo({ top, behavior: "smooth" });
  };

  return (
    <section
      id="home"
      className="relative min-h-[100svh] flex items-center overflow-hidden pt-24 pb-16"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_50%_at_80%_0%,color-mix(in_oklab,var(--primary)_12%,transparent),transparent_60%),radial-gradient(ellipse_50%_40%_at_0%_100%,color-mix(in_oklab,var(--accent)_10%,transparent),transparent_55%)]"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <motion.div
            className="order-2 lg:order-1"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="inline-flex items-center gap-2 mb-6 px-3 py-1.5 rounded-full border border-border bg-card text-sm text-foreground">
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-500/70 animate-ping motion-reduce:animate-none" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              Available for work
            </div>

            <p className="text-sm font-medium text-accent mb-3">Hello, I&apos;m</p>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-heading font-semibold tracking-tight text-foreground leading-[1.1] mb-4">
              {personalInfo.name}
            </h1>
            <p className="text-lg text-muted-foreground max-w-xl leading-relaxed mb-6">
              {personalInfo.tagline}
            </p>

            <div className="flex flex-wrap gap-2 mb-8">
              {roles.map((role) => (
                <span
                  key={role}
                  className="px-3 py-1.5 rounded-full text-sm border border-border bg-card text-foreground"
                >
                  {role}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 mb-8">
              <button
                type="button"
                className="inline-flex items-center gap-2 h-11 px-5 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors cursor-pointer"
                onClick={() => scrollTo("projects")}
              >
                View Projects
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                className="inline-flex items-center gap-2 h-11 px-5 rounded-lg border border-border bg-card text-foreground font-medium hover:border-primary/40 transition-colors cursor-pointer"
                onClick={() => scrollTo("resume")}
              >
                <Download className="w-4 h-4" />
                Resume
              </button>
              <a
                href={personalInfo.social.email}
                className="inline-flex items-center gap-2 h-11 px-5 rounded-lg border border-border bg-card text-foreground font-medium hover:border-accent/40 transition-colors"
              >
                <Mail className="w-4 h-4" />
                Contact
              </a>
            </div>

            <div className="flex items-center gap-4 mb-10">
              {[
                { icon: SiGithub, href: personalInfo.social.github, label: "GitHub" },
                { icon: FaLinkedin, href: personalInfo.social.linkedin, label: "LinkedIn" },
                { icon: SiDevdotto, href: personalInfo.social.devto, label: "Dev.to" },
              ].map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-primary transition-colors"
                  aria-label={label}
                >
                  <Icon className="w-5 h-5" />
                </a>
              ))}
              <a
                href={personalInfo.social.email}
                className="text-muted-foreground hover:text-accent transition-colors"
                aria-label="Email"
              >
                <Mail className="w-5 h-5" />
              </a>
              <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                <MapPin className="w-4 h-4" />
                {personalInfo.location}
              </span>
            </div>

            <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {statistics.map((stat) => (
                <div key={stat.label} className="rounded-xl border border-border bg-card px-4 py-3">
                  <dt className="text-xs text-muted-foreground">{stat.label}</dt>
                  <dd className="text-2xl font-semibold text-foreground tabular-nums">
                    {stat.value}
                    {stat.suffix}
                  </dd>
                </div>
              ))}
            </dl>
          </motion.div>

          <motion.div
            className="order-1 lg:order-2 flex justify-center lg:justify-end"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="relative w-full max-w-[220px] sm:max-w-xs lg:max-w-md">
              <div className="absolute -inset-3 rounded-[2rem] bg-gradient-to-br from-primary/20 via-transparent to-accent/25" />
              <div className="relative overflow-hidden rounded-[1.75rem] border border-border bg-card shadow-lg">
                <Image
                  src="/profile.jpg"
                  alt="Angel Zee Ngoh"
                  width={640}
                  height={640}
                  className="w-full h-auto object-cover aspect-square"
                  priority
                />
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
