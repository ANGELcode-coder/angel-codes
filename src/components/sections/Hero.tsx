import { Mail, MapPin } from "lucide-react";
import { personalInfo } from "@/lib/data";
import { SiGithub, SiDevdotto } from "react-icons/si";
import { FaLinkedin } from "react-icons/fa";
import { FadeIn } from "@/components/ui/FadeIn";
import { HeroActions } from "@/components/sections/HeroActions";
import { OpenForWorkBadge } from "@/components/ui/OpenForWorkBadge";
import { HeroStage } from "@/components/character/HeroStage";
import { HeroWireframe } from "@/components/sections/HeroWireframe";
import { ScrollDownBadge } from "@/components/ui/ScrollDownBadge";

const roles = [
  "Computer Engineering graduate",
  "Full-stack / MERN engineer",
  "Cloud software engineer",
];

export function Hero() {
  return (
    <section
      id="home"
      className="relative min-h-[100svh] flex items-center pt-20 pb-10 overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_50%_at_80%_0%,color-mix(in_oklab,var(--primary)_12%,transparent),transparent_60%),radial-gradient(ellipse_45%_35%_at_0%_72%,color-mix(in_oklab,var(--accent)_10%,transparent),transparent_70%)]"
      />
      <HeroWireframe />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <FadeIn mode="mount" y={18} duration={0.5}>
          <OpenForWorkBadge />
          <HeroStage />

          <p className="text-base md:text-lg font-light text-muted-foreground max-w-2xl leading-relaxed mb-4">
            {personalInfo.tagline}
          </p>

          <div className="flex flex-wrap gap-2 mb-5">
            {roles.map((role) => (
              <span
                key={role}
                className="px-3 py-1.5 rounded-full text-sm border border-border bg-card text-foreground"
              >
                {role}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 mb-5">
            <HeroActions />
            <a
              href={personalInfo.social.email}
              className="inline-flex items-center gap-2 h-11 px-5 rounded-lg border border-border bg-card text-foreground font-medium hover:border-accent/40 transition-colors"
            >
              <Mail className="w-4 h-4" />
              Contact
            </a>
            <ScrollDownBadge />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <div className="flex flex-wrap items-center gap-4">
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
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
