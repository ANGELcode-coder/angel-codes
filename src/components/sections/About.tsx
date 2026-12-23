"use client";

import { motion } from "framer-motion";
import { SectionWrapper } from "@/components/ui/SectionWrapper";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { timelineEvents } from "@/lib/data";
import Image from "next/image";

export function About() {
  return (
    <SectionWrapper id="about">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          title="About"
          subtitle="Software engineering with a focus on banking and fintech systems"
        />

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-12 items-start">
          <motion.div
            className="lg:col-span-2 flex justify-center"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45 }}
          >
            <div className="relative">
              <div className="relative w-64 h-64 md:w-80 md:h-80 rounded-2xl overflow-hidden border border-border bg-card shadow-sm">
                <Image
                  src="/profile.jpg"
                  alt="Angel Zee Ngoh"
                  width={320}
                  height={320}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </motion.div>

          <div className="lg:col-span-3">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45 }}
            >
              <p className="text-base md:text-lg text-muted-foreground leading-relaxed mb-6">
                I&apos;m a Computer Engineering student and hands-on software developer with practical
                experience across full-stack development, REST APIs, databases, authentication,
                testing and deployment. My work spans management platforms, dashboards and internal
                digital solutions — including an engineering internship at NFC Bank that exposed me
                to how enterprise banking technology is actually delivered.
              </p>
              <p className="text-base md:text-lg text-muted-foreground leading-relaxed mb-8">
                I&apos;m drawn to banking technology and digital financial services: secure
                authentication, role-based access control, reliable backends and payment-oriented
                system thinking. I enjoy turning ideas into scalable software that creates real-world
                impact, particularly for African communities.
              </p>
            </motion.div>

            <div className="relative">
              <div className="absolute left-4 top-0 bottom-0 w-px bg-border" />

              {timelineEvents.map((event, i) => (
                <motion.div
                  key={`${event.year}-${event.event}`}
                  className="relative pl-10 pb-8 last:pb-0"
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ delay: i * 0.05, duration: 0.35 }}
                >
                  <div className="absolute left-2.5 top-1.5 w-3 h-3 rounded-full bg-primary border-2 border-background z-10" />
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                      {event.year}
                    </span>
                    <p className="text-foreground font-medium mt-1.5">{event.event}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </SectionWrapper>
  );
}
