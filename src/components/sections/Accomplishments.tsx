"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import { Users, Award, Cpu, MapPin } from "lucide-react";
import { SectionWrapper } from "@/components/ui/SectionWrapper";
import { SectionHeading } from "@/components/ui/SectionHeading";
import {
  gallery,
  accomplishments,
  type GalleryItem,
} from "@/lib/data.community";
import { cn } from "@/lib/utils";

const CATEGORY_ICON = {
  community: Users,
  professional: Award,
  engineering: Cpu,
} as const;

function PhotoCard({
  item,
  index,
  onOpen,
}: {
  item: GalleryItem;
  index: number;
  onOpen: (index: number) => void;
}) {
  return (
    <motion.figure
      className={cn(
        "card-lift group relative overflow-hidden rounded-xl border border-border cursor-zoom-in bg-muted aspect-[4/5]",
        item.span === "wide" ? "sm:col-span-2" : ""
      )}
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ delay: index * 0.04, duration: 0.35 }}
      onClick={() => onOpen(index)}
    >
      <Image
        src={item.src}
        alt={item.alt}
        fill
        sizes={
          item.span === "wide"
            ? "(max-width: 640px) 100vw, (max-width: 1024px) 100vw, 50vw"
            : "(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 25vw"
        }
        className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
      />

      <figcaption className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/75 via-black/40 to-transparent">
        <p className="text-xs font-medium text-white/80 mb-1">{item.year}</p>
        <p className="font-medium text-sm text-white">
          {item.caption}
        </p>
      </figcaption>
    </motion.figure>
  );
}

function Lightbox({
  item,
  onClose,
  onPrev,
  onNext,
}: {
  item: GalleryItem | null;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);

  if (!item) return null;

  return (
    <motion.div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label={item.caption}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onKeyDown={(e) => {
        if (e.key === "Escape") onClose();
        if (e.key === "ArrowLeft") onPrev();
        if (e.key === "ArrowRight") onNext();
      }}
      tabIndex={-1}
    >
      <div
        className="absolute inset-0 bg-foreground/50 backdrop-blur-sm"
        onClick={onClose}
      />

      <motion.div
        className="relative max-w-4xl w-full rounded-xl border border-border bg-card overflow-hidden shadow-xl"
        initial={{ scale: 0.98, y: 12 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.98, y: 12 }}
        transition={{ duration: 0.2 }}
      >
        <div className="relative w-full h-[70vh] bg-muted">
          <Image
            src={item.src}
            alt={item.alt}
            fill
            sizes="(max-width: 896px) 100vw, 896px"
            className="object-contain"
          />
        </div>

        <div className="p-5 border-t border-border">
          <h3 className="font-semibold text-foreground mb-1.5">
            {item.caption}
          </h3>
          <p className="text-sm text-muted-foreground">{item.context}</p>
        </div>

        <div className="absolute top-3 right-3 flex gap-2">
          <button
            onClick={onPrev}
            aria-label="Previous photo"
            className="w-8 h-8 rounded-md bg-card/90 border border-border text-foreground hover:bg-muted transition-colors cursor-pointer"
          >
            <span aria-hidden="true">&larr;</span>
          </button>
          <button
            onClick={onNext}
            aria-label="Next photo"
            className="w-8 h-8 rounded-md bg-card/90 border border-border text-foreground hover:bg-muted transition-colors cursor-pointer"
          >
            <span aria-hidden="true">&rarr;</span>
          </button>
          <button
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 rounded-md bg-card/90 border border-border text-foreground hover:bg-muted transition-colors cursor-pointer"
          >
            <span aria-hidden="true">&times;</span>
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

export function Accomplishments() {
  const [lightbox, setLightbox] = useState<number | null>(null);

  const current = lightbox === null ? null : gallery[lightbox];

  const openPrev = () =>
    setLightbox((i) => (i === null ? null : (i - 1 + gallery.length) % gallery.length));
  const openNext = () =>
    setLightbox((i) => (i === null ? null : (i + 1) % gallery.length));

  return (
    <SectionWrapper id="accomplishments">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          title="Beyond the code"
          subtitle="Community work, events, and accomplishments outside the editor"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-16">
          {accomplishments.map((item, i) => {
            const Icon = CATEGORY_ICON[item.category];
            return (
              <motion.article
                key={item.id}
                className="card-lift p-6 rounded-xl bg-card border border-border"
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ delay: i * 0.04, duration: 0.35 }}
              >
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>

                  <div className="min-w-0">
                    {item.metric && (
                      <span className="text-xs font-semibold uppercase tracking-wider text-accent mb-1.5 inline-block">
                        {item.metric}
                      </span>
                    )}
                    <h3 className="text-base font-semibold text-foreground mb-2">
                      {item.title}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>

        <div>
          <div className="flex items-center justify-center gap-2 mb-10">
            <MapPin className="w-4 h-4 text-primary" aria-hidden="true" />
            <h3 className="text-sm font-medium text-muted-foreground">
              In the field, Yaoundé, Cameroon
            </h3>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 auto-rows-auto">
            {gallery.map((item, i) => (
              <PhotoCard
                key={item.src}
                item={item}
                index={i}
                onOpen={setLightbox}
              />
            ))}
          </div>
        </div>
      </div>

      <Lightbox
        item={current}
        onClose={() => setLightbox(null)}
        onPrev={openPrev}
        onNext={openNext}
      />
    </SectionWrapper>
  );
}
