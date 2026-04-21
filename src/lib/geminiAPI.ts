import {
  AMBIENT_SOUNDS,
  EXPERIENCE_TYPES,
  MOOD_CATEGORIES,
  type AmbientSound,
  type ExperienceType,
  type MoodAnalysis,
  type MoodCategory,
} from '@/types';
import {
  chooseExperience,
  createFallbackAnalysis,
  createFallbackStory,
  createPowerPhrases,
  detectLiveMood,
  estimateIntensity,
  getPaletteForMood,
  sanitizeHex,
} from './moodHeuristics';

const MODEL = 'gemini-1.5-flash';

const SYSTEM_PROMPT = `
You are an emotionally intelligent mood analyzer for a web app called Moodscape.
The user will describe their current mood in free text.

Return ONLY a valid JSON object (no markdown, no preamble, no backticks) with:
{
  "moodCategory": one of ["sad", "anxious", "doubtful", "happy", "angry", "bored", "neutral"],
  "intensity": a number from 1 to 10,
  "tone": a 2-word poetic description of their emotional state,
  "experienceType": one of ["rainWorld", "comfortStory", "breathingOrb", "calmRipples", "starConstellation", "mirrorWords", "confettiWorld", "bubbleGame", "punchBag", "stormClear", "miniGame", "generativeArt", "cosmicWander"],
  "personalizedMessage": a warm, empathetic 1-2 sentence message addressing the user directly,
  "affirmation": a powerful single sentence tailored to what they wrote,
  "ambientSound": one of ["rain", "forest", "ocean", "cosmic", "fire", "silence"],
  "powerPhrases": an array of 5 short empowering rewrite phrases,
  "colorPalette": {
    "primary": hex color string,
    "secondary": hex color string,
    "accent": hex color string,
    "background": hex color string
  }
}

Choose the experience that will genuinely help this person right now.
Map mood to experience wisely:
- sad → rainWorld or comfortStory
- anxious → breathingOrb or calmRipples
- doubtful → starConstellation or mirrorWords
- happy → confettiWorld or bubbleGame
- angry → punchBag or stormClear
- bored → miniGame or generativeArt
- neutral → cosmicWander

Return ONLY the JSON object. No explanation. No markdown. No wrapping.
`;

const STORY_PROMPT = `
Write a comforting five-paragraph story for a person using Moodscape.
Keep it warm, cinematic, and emotionally grounded.
Each paragraph should be 2-4 sentences.
Do not add a title, bullets, or markdown.
`;

function isMoodCategory(value: unknown): value is MoodCategory {
  return typeof value === 'string' && MOOD_CATEGORIES.includes(value as MoodCategory);
}

function isExperienceType(value: unknown): value is ExperienceType {
  return typeof value === 'string' && EXPERIENCE_TYPES.includes(value as ExperienceType);
}

function isAmbientSound(value: unknown): value is AmbientSound {
  return typeof value === 'string' && AMBIENT_SOUNDS.includes(value as AmbientSound);
}

async function requestGeminiJson(prompt: string, apiKey: string) {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: prompt }],
          },
        ],
        generationConfig: {
          temperature: 0.72,
          maxOutputTokens: 700,
        },
      }),
    },
  );

  if (!response.ok) {
    throw new Error(`Gemini request failed with status ${response.status}`);
  }

  const data = await response.json();
  return data?.candidates?.[0]?.content?.parts?.map((part: { text?: string }) => part.text ?? '').join('') ?? '';
}

function parseCandidateJson(raw: string) {
  const clean = raw.replace(/```json|```/g, '').trim();
  const objectMatch = clean.match(/\{[\s\S]*\}/);
  if (!objectMatch) {
    throw new Error('No JSON object found in Gemini response');
  }

  return JSON.parse(objectMatch[0]) as Record<string, unknown>;
}

function normalizeAnalysis(
  payload: Record<string, unknown>,
  userText: string,
  submissionCount: number,
): MoodAnalysis {
  const fallback = createFallbackAnalysis(userText, submissionCount);
  const moodCategory = isMoodCategory(payload.moodCategory)
    ? payload.moodCategory
    : detectLiveMood(userText);
  const intensity = Math.max(
    1,
    Math.min(10, Number(payload.intensity) || estimateIntensity(userText, moodCategory)),
  );

  const rawExperience = isExperienceType(payload.experienceType)
    ? payload.experienceType
    : chooseExperience(moodCategory, intensity, submissionCount);

  const experienceType: ExperienceType =
    submissionCount >= 3 ? 'dreamMode' : rawExperience;

  const powerPhrases = Array.isArray(payload.powerPhrases)
    ? payload.powerPhrases
        .map((phrase) => (typeof phrase === 'string' ? phrase.trim() : ''))
        .filter(Boolean)
        .slice(0, 5)
    : createPowerPhrases(userText, moodCategory);

  return {
    moodCategory,
    intensity,
    tone: typeof payload.tone === 'string' && payload.tone.trim() ? payload.tone.trim() : fallback.tone,
    experienceType,
    personalizedMessage:
      typeof payload.personalizedMessage === 'string' && payload.personalizedMessage.trim()
        ? payload.personalizedMessage.trim()
        : fallback.personalizedMessage,
    affirmation:
      typeof payload.affirmation === 'string' && payload.affirmation.trim()
        ? payload.affirmation.trim()
        : fallback.affirmation,
    ambientSound: isAmbientSound(payload.ambientSound) ? payload.ambientSound : fallback.ambientSound,
    colorPalette: {
      primary: sanitizeHex((payload.colorPalette as Record<string, unknown> | undefined)?.primary, getPaletteForMood(moodCategory).primary),
      secondary: sanitizeHex((payload.colorPalette as Record<string, unknown> | undefined)?.secondary, getPaletteForMood(moodCategory).secondary),
      accent: sanitizeHex((payload.colorPalette as Record<string, unknown> | undefined)?.accent, getPaletteForMood(moodCategory).accent),
      background: sanitizeHex((payload.colorPalette as Record<string, unknown> | undefined)?.background, getPaletteForMood(moodCategory).background),
    },
    powerPhrases: powerPhrases.length === 5 ? powerPhrases : fallback.powerPhrases,
  };
}

export async function analyzeMood(userText: string, submissionCount = 0): Promise<MoodAnalysis> {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY?.trim();

  if (!apiKey) {
    return createFallbackAnalysis(userText, submissionCount);
  }

  try {
    const raw = await requestGeminiJson(
      `${SYSTEM_PROMPT}\n\nUser mood description: ${userText}`,
      apiKey,
    );
    return normalizeAnalysis(parseCandidateJson(raw), userText, submissionCount);
  } catch (error) {
    console.warn('Falling back to local mood analysis.', error);
    return createFallbackAnalysis(userText, submissionCount);
  }
}

async function streamFromGemini(
  prompt: string,
  apiKey: string,
  onChunk: (value: string) => void,
) {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:streamGenerateContent?alt=sse&key=${apiKey}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.78,
          maxOutputTokens: 900,
        },
      }),
    },
  );

  if (!response.ok || !response.body) {
    throw new Error(`Gemini streaming request failed with status ${response.status}`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let fullText = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) {
      break;
    }

    buffer += decoder.decode(value, { stream: true });
    const events = buffer.split('\n\n');
    buffer = events.pop() ?? '';

    for (const event of events) {
      const dataLine = event
        .split('\n')
        .find((line) => line.startsWith('data: '));

      if (!dataLine) {
        continue;
      }

      const payload = dataLine.slice(6).trim();
      if (!payload || payload === '[DONE]') {
        continue;
      }

      try {
        const parsed = JSON.parse(payload);
        const nextText =
          parsed?.candidates?.[0]?.content?.parts
            ?.map((part: { text?: string }) => part.text ?? '')
            .join('') ?? '';

        if (nextText && !fullText.endsWith(nextText)) {
          fullText += nextText;
          onChunk(fullText);
        }
      } catch {
        // Ignore malformed streaming chunks.
      }
    }
  }

  return fullText;
}

async function simulateStreaming(text: string, onChunk: (value: string) => void) {
  let output = '';
  for (const token of text.split(' ')) {
    output += `${token} `;
    onChunk(output.trim());
    await new Promise((resolve) => window.setTimeout(resolve, 32));
  }
}

export async function streamComfortStory(
  userText: string,
  analysis: MoodAnalysis,
  onChunk: (value: string) => void,
) {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY?.trim();
  const storyPrompt = `${STORY_PROMPT}

User description: ${userText}
Tone: ${analysis.tone}
Affirmation: ${analysis.affirmation}
Mood category: ${analysis.moodCategory}
`;

  if (!apiKey) {
    await simulateStreaming(createFallbackStory(userText, analysis).join('\n\n'), onChunk);
    return;
  }

  try {
    const streamed = await streamFromGemini(storyPrompt, apiKey, onChunk);
    if (!streamed.trim()) {
      throw new Error('No streamed story returned');
    }
  } catch (error) {
    console.warn('Falling back to local comfort story.', error);
    await simulateStreaming(createFallbackStory(userText, analysis).join('\n\n'), onChunk);
  }
}
