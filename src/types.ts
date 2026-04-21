export const MOOD_CATEGORIES = [
  'sad',
  'anxious',
  'doubtful',
  'happy',
  'angry',
  'bored',
  'neutral',
] as const;

export const EXPERIENCE_TYPES = [
  'rainWorld',
  'comfortStory',
  'breathingOrb',
  'calmRipples',
  'starConstellation',
  'mirrorWords',
  'confettiWorld',
  'bubbleGame',
  'punchBag',
  'stormClear',
  'miniGame',
  'generativeArt',
  'cosmicWander',
  'dreamMode',
] as const;

export const AMBIENT_SOUNDS = [
  'rain',
  'forest',
  'ocean',
  'cosmic',
  'fire',
  'silence',
] as const;

export type MoodCategory = (typeof MOOD_CATEGORIES)[number];
export type ExperienceType = (typeof EXPERIENCE_TYPES)[number];
export type AmbientSound = (typeof AMBIENT_SOUNDS)[number];

export interface ColorPalette {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
}

export interface MoodAnalysis {
  moodCategory: MoodCategory;
  intensity: number;
  tone: string;
  experienceType: ExperienceType;
  personalizedMessage: string;
  affirmation: string;
  ambientSound: AmbientSound;
  colorPalette: ColorPalette;
  powerPhrases: string[];
}

export interface ExperienceProps {
  analysis: MoodAnalysis;
  onReset: () => void;
  onFeelBetter: () => void;
  userInput: string;
}
