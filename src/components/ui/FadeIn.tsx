"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface FadeInProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  y?: number;
  amount?: number;
  mode?: "inView" | "mount";
}

export function FadeIn({
  children,
  className,
  delay = 0,
  duration = 0.35,
  y = 12,
  amount = 0.15,
  mode = "inView",
}: FadeInProps) {
  const motionProps =
    mode === "mount"
      ? {
          initial: { opacity: 0, y },
          animate: { opacity: 1, y: 0 },
        }
      : {
          initial: { opacity: 0, y },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount },
        };

  return (
    <motion.div
      className={cn(className)}
      transition={{ delay, duration, ease: [0.22, 1, 0.36, 1] }}
      {...motionProps}
    >
      {children}
    </motion.div>
  );
}
