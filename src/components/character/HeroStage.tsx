"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { DeveloperCharacter, type CharacterPose } from "@/components/character/DeveloperCharacter";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { personalInfo } from "@/lib/data";

const INTRO_WORDS = [
  "Angel",
  "Zee",
  "Ngoh",
  "is",
  "a",
  "Computer",
  "Engineering",
  "graduate",
  "and",
  "Full-Stack",
  "/",
  "MERN",
  "&",
  "Cloud",
  "Software",
  "Engineer.",
];

export function HeroStage() {
  const reducedMotion = usePrefersReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const walkerRef = useRef<HTMLDivElement>(null);
  const helloRef = useRef<HTMLParagraphElement>(null);
  const nameRef = useRef<HTMLHeadingElement>(null);
  const wordsRef = useRef<HTMLSpanElement[]>([]);
  const [pose, setPose] = useState<CharacterPose>("walk");
  const [walking, setWalking] = useState(true);
  const [showChair, setShowChair] = useState(false);

  const displayPose = reducedMotion ? "welcome" : pose;
  const displayWalking = reducedMotion ? false : walking;
  const displayChair = reducedMotion ? true : showChair;

  useEffect(() => {
    if (reducedMotion) {
      gsap.set([helloRef.current, nameRef.current, ...wordsRef.current], {
        autoAlpha: 1,
        y: 0,
      });
      const stage = stageRef.current;
      const walker = walkerRef.current;
      if (stage && walker) {
        const travel = Math.max(stage.clientWidth - walker.clientWidth - 24, 80);
        gsap.set(walker, { x: Math.max(travel * 0.5, 12), y: 28 });
      }
      return;
    }

    const stage = stageRef.current;
    const walker = walkerRef.current;
    if (!stage || !walker) return;

    const ctx = gsap.context(() => {
      const travel = Math.max(stage.clientWidth - walker.clientWidth - 24, 80);
      gsap.set(walker, { x: 0, y: 0 });
      gsap.set([helloRef.current, nameRef.current], { autoAlpha: 0, y: 12 });
      gsap.set(wordsRef.current, { autoAlpha: 0, y: 8 });

      const timeline = gsap.timeline({ defaults: { ease: "power2.out" } });

      timeline
        .to(walker, {
          x: travel,
          duration: 2.2,
          ease: "none",
        })
        .add(() => {
          setWalking(false);
          setPose("stand");
        })
        .to(helloRef.current, { autoAlpha: 1, y: 0, duration: 0.4 })
        .to(nameRef.current, { autoAlpha: 1, y: 0, duration: 0.45 }, "-=0.15")
        .add(() => {
          setWalking(true);
          setPose("walk");
        })
        .to(walker, {
          x: Math.max(travel * 0.58, 24),
          y: 28,
          duration: 1.15,
          ease: "power1.inOut",
        })
        .add(() => {
          setWalking(false);
          setShowChair(true);
          setPose("sit");
        })
        .to(walker, { y: 28, duration: 0.35, ease: "power2.out" })
        .add(() => setPose("welcome"))
        .to(wordsRef.current, {
          autoAlpha: 1,
          y: 0,
          duration: 0.28,
          stagger: 0.08,
        });
    }, stage);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <div className="w-full">
      <div
        ref={stageRef}
        className="relative mb-6 h-[230px] overflow-hidden rounded-[1.75rem] border border-border bg-card/70 sm:h-[270px]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-primary/10 to-transparent"
        />
        <div ref={walkerRef} className="absolute bottom-4 left-3">
          <DeveloperCharacter
            pose={displayPose}
            walking={displayWalking}
            showChair={displayChair}
          />
        </div>
      </div>

      <p ref={helloRef} className="text-sm font-light tracking-[0.18em] uppercase text-accent mb-3">
        Hello
      </p>
      <h1
        ref={nameRef}
        className="text-4xl sm:text-5xl lg:text-6xl font-heading tracking-tight text-foreground leading-[1.05] mb-4"
      >
        <span className="font-light">{personalInfo.name.split(" ").slice(0, 2).join(" ")}</span>{" "}
        <span className="font-bold">{personalInfo.name.split(" ").slice(2).join(" ")}</span>
      </h1>
      <p className="text-lg font-light text-muted-foreground max-w-2xl leading-relaxed mb-6 min-h-[3.5rem]">
        {INTRO_WORDS.map((word, index) => (
          <span
            key={`${word}-${index}`}
            ref={(node) => {
              if (node) wordsRef.current[index] = node;
            }}
            className={`inline-block mr-[0.35em] ${
              ["Angel", "Zee", "Ngoh", "Computer", "Engineering", "MERN", "Cloud"].includes(word)
                ? "font-semibold text-foreground"
                : "font-light"
            }`}
          >
            {word}
          </span>
        ))}
      </p>
    </div>
  );
}
