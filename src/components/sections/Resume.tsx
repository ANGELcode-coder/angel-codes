"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { SectionWrapper } from "@/components/ui/SectionWrapper";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Download, FileText, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Resume() {
  const [busy, setBusy] = useState<"download" | "view" | null>(null);

  const withPdf = async (
    action: (doc: import("jspdf").jsPDF) => void
  ): Promise<void> => {
    const { generateResume } = await import("@/lib/generateResume");
    action(generateResume());
  };

  const handleDownload = async () => {
    setBusy("download");
    try {
      await withPdf(doc => doc.save("Angel_Zee_Ngoh_Resume.pdf"));
    } finally {
      setBusy(null);
    }
  };

  const handleView = async () => {
    setBusy("view");
    try {
      await withPdf(doc => {
        const blob = doc.output("bloburl");
        window.open(blob, "_blank");
      });
    } finally {
      setBusy(null);
    }
  };

  return (
    <SectionWrapper id="resume" className="bg-muted/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          title="Resume"
          subtitle="Download a PDF or view it in the browser"
        />

        <motion.div
          className="max-w-3xl mx-auto rounded-2xl bg-card border border-border overflow-hidden"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.4 }}
        >
          <div className="bg-gradient-to-br from-primary/10 via-muted to-accent/10 flex items-center justify-center border-b border-border py-12">
            <div className="text-center px-6">
              <FileText className="w-12 h-12 text-primary mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-foreground">
                Angel Zee Ngoh Resume
              </h3>
              <p className="text-sm text-muted-foreground mt-2">
                Software Engineer & Full-Stack Developer
              </p>
            </div>
          </div>

          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <h4 className="text-sm font-semibold text-foreground mb-3">Experience</h4>
                <ul className="space-y-2">
                  {[
                    "Software Developer, Digimark Consulting",
                    "Engineering Intern, NFC Bank SA",
                    "Freelance Software Developer",
                  ].map((item) => (
                    <li key={item} className="text-sm text-foreground flex items-start gap-2">
                      <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="text-sm font-semibold text-foreground mb-3">Education</h4>
                <ul className="space-y-2">
                  {[
                    "B.Sc. Software Engineering, YIBS, 2025–2026",
                    "HND Computer Software Engineering, YIBS, 2023–2025",
                    "24+ Microsoft & industry certifications",
                  ].map((item) => (
                    <li key={item} className="text-sm text-foreground flex items-start gap-2">
                      <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-foreground mb-3">Core stack</h4>
              <div className="flex flex-wrap gap-2">
                {[
                  "TypeScript", "JavaScript", "Python", "Java", "Kotlin", "SQL",
                  "MERN Stack", "React", "Next.js", "Vite", "Tailwind CSS",
                  "Node.js", "Express.js", "MongoDB", "NestJS", "REST APIs",
                  "PostgreSQL", "MySQL", "Supabase", "Docker",
                ].map((skill) => (
                  <span
                    key={skill}
                    className="px-2.5 py-1 rounded-md text-xs text-muted-foreground bg-muted border border-border"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Button
                onClick={handleDownload}
                disabled={busy !== null}
                className="flex-1 gap-2 h-11"
              >
                {busy === "download" ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
                Download Resume (PDF)
              </Button>
              <Button
                variant="neon"
                disabled={busy !== null}
                className="flex-1 gap-2 h-11"
                onClick={handleView}
              >
                {busy === "view" ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <FileText className="w-4 h-4" />
                )}
                View Online
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </SectionWrapper>
  );
}
