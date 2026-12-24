"use client";

import { usePathname, useRouter } from "next/navigation";
import { personalInfo, navLinks } from "@/lib/data";

export function Footer() {
  const pathname = usePathname();
  const router = useRouter();

  const scrollTo = (href: string) => {
    if (pathname !== "/") {
      router.push(`/${href}`);
      return;
    }
    const id = href.replace("#", "");
    const el = document.getElementById(id);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 80;
    window.scrollTo({ top, behavior: "smooth" });
  };

  return (
    <footer className="relative border-t border-border bg-card">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          <div>
            <h3 className="text-xl font-heading font-semibold text-foreground mb-4">
              Angel Codes
            </h3>
            <p className="text-muted-foreground text-sm leading-relaxed max-w-xs">
              {personalInfo.tagline}
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-foreground mb-5">Navigation</h4>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2.5">
              {navLinks.map(({ label, href }) => (
                <button
                  key={href}
                  onClick={() => scrollTo(href)}
                  className="text-left text-sm text-muted-foreground transition-colors hover:text-primary cursor-pointer"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-foreground mb-5">Connect</h4>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2.5">
              {[
                { label: "GitHub", href: personalInfo.social.github },
                { label: "LinkedIn", href: personalInfo.social.linkedin },
                { label: "Dev.to", href: personalInfo.social.devto },
                { label: "Email", href: personalInfo.social.email, internal: true },
              ].map(({ label, href, internal }) => (
                <a
                  key={label}
                  href={href}
                  {...(internal ? {} : { target: "_blank", rel: "noopener noreferrer" })}
                  className="text-sm text-muted-foreground hover:text-primary transition-colors"
                >
                  {label}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3 text-center">
          <p className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} {personalInfo.name}. All rights reserved.
          </p>
          <p className="text-sm text-muted-foreground">
            Built with Next.js · TypeScript · Tailwind
          </p>
        </div>
      </div>
    </footer>
  );
}
