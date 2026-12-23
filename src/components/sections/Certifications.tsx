"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { SectionWrapper } from "@/components/ui/SectionWrapper";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { certifications } from "@/lib/data";
import { Award } from "lucide-react";
import { cn } from "@/lib/utils";

const categories = [
  { id: "professional", label: "Professional" },
  { id: "artificial-intelligence", label: "AI" },
  { id: "software", label: "Software" },
  { id: "cloud", label: "Cloud" },
  { id: "digital-skills", label: "Digital skills" },
];

const professionalCategories = new Set([
  "artificial-intelligence",
  "software",
  "cloud",
]);

export function Certifications() {
  const [activeCategory, setActiveCategory] = useState("professional");

  const filtered =
    activeCategory === "professional"
      ? certifications.filter((c) => professionalCategories.has(c.category))
      : certifications.filter((c) => c.category === activeCategory);

  return (
    <SectionWrapper id="certifications">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          title="Certifications"
          subtitle="Credentials that support the engineering work above"
        />

        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={cn(
                "px-4 py-2 rounded-full text-sm font-medium transition-colors cursor-pointer",
                activeCategory === cat.id
                  ? "bg-primary text-primary-foreground"
                  : "bg-card border border-border text-muted-foreground hover:text-foreground"
              )}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((cert, i) => (
            <motion.div
              key={cert.title}
              className="card-lift p-5 rounded-xl bg-card border border-border"
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ delay: i * 0.03, duration: 0.35 }}
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
                  <Award className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold text-foreground">
                    {cert.title}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {cert.issuer} · {cert.year}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {filtered.length === 0 && (
          <p className="text-center text-muted-foreground py-12 text-sm">
            No certifications in this category yet.
          </p>
        )}
      </div>
    </SectionWrapper>
  );
}
