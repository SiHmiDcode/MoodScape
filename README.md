# Moodscape

Moodscape is an immersive, mood-reactive web app that turns a plain-text emotional check-in into a cinematic browser experience. Depending on what the user shares, Moodscape can respond with reflective worlds, breathing exercises, mini-games, celebratory scenes, or a secret dream mode.

## Stack

- React 18 + Vite + TypeScript
- Tailwind CSS v3
- GSAP + Framer Motion
- Three.js + React Three Fiber + drei
- tsParticles
- Zustand
- Howler.js
- Gemini 1.5 Flash via `fetch()`

## Getting Started

1. Duplicate `.env.example` and rename the copy to `.env`.
2. Add your Gemini API key after the `=` sign:

   ```env
   VITE_GEMINI_API_KEY=AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXX
   ```

3. Install dependencies and start the app:

   ```bash
   npm install
   npm run dev
   ```

4. Open [http://localhost:5173](http://localhost:5173).

## Beginner Gemini API Setup

1. Go to [Google AI Studio](https://aistudio.google.com) and sign in.
2. Click **Get API key**.
3. Click **Create API key**.
4. Copy the generated key.
5. Paste it into `.env` after `VITE_GEMINI_API_KEY=`.

Important:

- Never share your `.env` file.
- Never commit your API key.
- If you accidentally expose it, delete the key in Google AI Studio and create a new one.

## Scripts

- `npm run dev` starts the local Vite dev server.
- `npm run build` creates a production build in `dist/`.
- `npm run preview` previews the production output locally.
- `npm run lint` runs ESLint.

## Project Notes

- Moodscape includes local fallback mood analysis when no Gemini key is provided, so the UI can still be explored safely.
- Ambient audio files live in `public/sounds/`.
- `vercel.json` is included for static SPA rewrites on Vercel.
