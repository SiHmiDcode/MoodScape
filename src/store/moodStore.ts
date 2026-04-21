import { create } from 'zustand';
import type { MoodAnalysis } from '@/types';

type Phase = 'input' | 'loading' | 'experience';

const readStoredStars = () => {
  if (typeof window === 'undefined') {
    return 0;
  }
  const stored = window.localStorage.getItem('moodscape-stars');
  return Number(stored) || 0;
};

interface MoodState {
  phase: Phase;
  userInput: string;
  analysis: MoodAnalysis | null;
  experienceHistory: MoodAnalysis[];
  sessionSubmissions: number;
  dreamUnlocked: boolean;
  persistentStars: number;
  audioMuted: boolean;
  setPhase: (phase: Phase) => void;
  setUserInput: (value: string) => void;
  setAnalysis: (analysis: MoodAnalysis) => void;
  incrementSession: () => void;
  addConstellationStar: () => void;
  toggleMute: () => void;
  reset: () => void;
}

export const useMoodStore = create<MoodState>((set) => ({
  phase: 'input',
  userInput: '',
  analysis: null,
  experienceHistory: [],
  sessionSubmissions: 0,
  dreamUnlocked: false,
  persistentStars: readStoredStars(),
  audioMuted: false,
  setPhase: (phase) => set({ phase }),
  setUserInput: (value) => set({ userInput: value }),
  setAnalysis: (analysis) =>
    set((state) => ({
      analysis,
      experienceHistory: [analysis, ...state.experienceHistory].slice(0, 6),
    })),
  incrementSession: () =>
    set((state) => {
      const sessionSubmissions = state.sessionSubmissions + 1;
      return {
        sessionSubmissions,
        dreamUnlocked: sessionSubmissions >= 3,
      };
    }),
  addConstellationStar: () =>
    set((state) => {
      const persistentStars = state.persistentStars + 1;
      if (typeof window !== 'undefined') {
        window.localStorage.setItem('moodscape-stars', String(persistentStars));
      }
      return { persistentStars };
    }),
  toggleMute: () => set((state) => ({ audioMuted: !state.audioMuted })),
  reset: () =>
    set((state) => ({
      phase: 'input',
      userInput: '',
      analysis: null,
      experienceHistory: state.experienceHistory,
      sessionSubmissions: state.sessionSubmissions,
      dreamUnlocked: state.dreamUnlocked,
      persistentStars: state.persistentStars,
      audioMuted: state.audioMuted,
    })),
}));

export type { Phase };
