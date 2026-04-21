import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        body: ['"DM Sans"', 'sans-serif'],
        display: ['"Playfair Display"', 'serif'],
        playful: ['"Fredoka One"', 'cursive'],
        mono: ['"Space Mono"', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 30px rgba(125, 211, 252, 0.22)',
      },
    },
  },
  plugins: [],
} satisfies Config;
