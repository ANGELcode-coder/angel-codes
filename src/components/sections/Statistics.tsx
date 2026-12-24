"use client";

import { motion } from "framer-motion";
import { statistics } from "@/lib/data";

export function Statistics() {
  return (
    <section className="py-12 md:py-16 relative" aria-label="Statistics">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-5">
          {statistics.map((stat, i) => (
            <motion.div
              key={stat.label}
              className="card-lift text-center p-6 rounded-xl bg-card border border-border"
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ delay: i * 0.05, duration: 0.35 }}
            >
              <div className="text-3xl md:text-4xl font-semibold text-primary tabular-nums mb-2">
                {stat.value}
                {stat.suffix}
              </div>
              <div className="text-sm text-muted-foreground">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
