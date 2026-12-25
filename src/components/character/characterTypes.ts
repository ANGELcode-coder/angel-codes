export type CharacterPose = "stand" | "walk" | "sit" | "welcome";

export type StageCue = "enter" | "greet" | "toChair" | "settle" | "welcome";

export interface CharacterViewProps {
  pose?: CharacterPose;
  walking?: boolean;
  showChair?: boolean;
  cue?: StageCue;
  variant?: "hero" | "companion";
  stride?: number;
  reducedMotion?: boolean;
  className?: string;
}
