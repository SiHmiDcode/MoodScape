import { useEffect } from 'react';
import type { MoodAnalysis } from '@/types';

export function useDynamicPalette(analysis: MoodAnalysis | null) {
  useEffect(() => {
    const root = document.documentElement;
    const palette = analysis?.colorPalette ?? {
      primary: '#7c3aed',
      secondary: '#4a90d9',
      accent: '#f59e0b',
      background: '#05050f',
    };

    root.style.setProperty('--color-primary', palette.primary);
    root.style.setProperty('--color-secondary', palette.secondary);
    root.style.setProperty('--color-accent', palette.accent);
    root.style.setProperty('--color-bg', palette.background);
  }, [analysis]);
}
