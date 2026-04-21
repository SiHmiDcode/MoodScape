import type {
  AmbientSound,
  ColorPalette,
  ExperienceType,
  MoodAnalysis,
  MoodCategory,
} from '@/types';

const KEYWORD_BANK: Record<MoodCategory, string[]> = {
  sad: ['sad', 'alone', 'hurt', 'cry', 'broken', 'heavy', 'empty', 'grief', 'down'],
  anxious: ['anxious', 'panic', 'worried', 'fear', 'scared', 'overwhelmed', 'loud', 'stress'],
  doubtful: ['doubt', 'not good enough', 'imposter', 'unsure', 'uncertain', 'confidence', 'failing'],
  happy: ['happy', 'joy', 'great', 'amazing', 'excited', 'celebrate', 'love', 'thrilled'],
  angry: ['angry', 'mad', 'furious', 'rage', 'frustrated', 'annoyed', 'irritated'],
  bored: ['bored', 'restless', 'nothing', 'stuck', 'dull', 'meh', 'blank'],
  neutral: ['okay', 'fine', 'steady', 'neutral', 'calm'],
};

const MOOD_TONES: Record<MoodCategory, string[]> = {
  sad: ['quiet storm', 'blue ember', 'soft rain'],
  anxious: ['electric hush', 'restless tide', 'spinning sky'],
  doubtful: ['shifting horizon', 'hidden spark', 'dim sunrise'],
  happy: ['golden bloom', 'bright tide', 'sunlit pulse'],
  angry: ['burning thunder', 'storm forge', 'molten breath'],
  bored: ['static drift', 'blank arcade', 'idle spark'],
  neutral: ['cosmic hush', 'still orbit', 'clear dusk'],
};

const DEFAULT_MESSAGES: Record<MoodCategory, string> = {
  sad: "You're carrying a lot right now, and you don't have to carry it alone. Let's make this space a little softer for you.",
  anxious: "Your nervous system has been doing a lot of work. Let's give it something gentle and steady to hold onto.",
  doubtful: "That inner critic is loud, but it is not the whole truth. Let's put something stronger in front of it.",
  happy: 'Something bright is alive in you right now. Let’s stretch that joy into something playful and unforgettable.',
  angry: "There's heat in what you're feeling, and it deserves a safe release. Let's move it until it loosens.",
  bored: "Your energy feels underfed, not empty. Let's wake it up with something surprising and alive.",
  neutral: 'You might not need fixing right now. Let’s turn this moment into a gentle drift and see what surfaces.',
};

const DEFAULT_AFFIRMATIONS: Record<MoodCategory, string> = {
  sad: 'Even now, your softness is a strength worth protecting.',
  anxious: 'You are safe enough to take this next breath slowly.',
  doubtful: 'You do not need perfect certainty to move with courage.',
  happy: 'Your joy is real, and you are allowed to make it bigger.',
  angry: 'Release is not weakness; it is space opening back up inside you.',
  bored: 'Curiosity returns the moment you let yourself play again.',
  neutral: 'Even quiet feelings can open extraordinary worlds.',
};

const DEFAULT_SOUND: Record<MoodCategory, AmbientSound> = {
  sad: 'rain',
  anxious: 'ocean',
  doubtful: 'cosmic',
  happy: 'forest',
  angry: 'fire',
  bored: 'cosmic',
  neutral: 'cosmic',
};

export const DEFAULT_PALETTES: Record<MoodCategory, ColorPalette> = {
  sad: {
    primary: '#5b7cfa',
    secondary: '#6db7ff',
    accent: '#f8d59b',
    background: '#060914',
  },
  anxious: {
    primary: '#7c3aed',
    secondary: '#38bdf8',
    accent: '#c084fc',
    background: '#070311',
  },
  doubtful: {
    primary: '#0d9488',
    secondary: '#67e8f9',
    accent: '#facc15',
    background: '#041013',
  },
  happy: {
    primary: '#f59e0b',
    secondary: '#fb7185',
    accent: '#fef08a',
    background: '#170b06',
  },
  angry: {
    primary: '#ef4444',
    secondary: '#f97316',
    accent: '#38bdf8',
    background: '#130607',
  },
  bored: {
    primary: '#14b8a6',
    secondary: '#60a5fa',
    accent: '#f472b6',
    background: '#031018',
  },
  neutral: {
    primary: '#94a3b8',
    secondary: '#7dd3fc',
    accent: '#e2e8f0',
    background: '#05050f',
  },
};

const EXPERIENCE_MAP: Record<MoodCategory, ExperienceType[]> = {
  sad: ['rainWorld', 'comfortStory'],
  anxious: ['breathingOrb', 'calmRipples'],
  doubtful: ['starConstellation', 'mirrorWords'],
  happy: ['confettiWorld', 'bubbleGame'],
  angry: ['punchBag', 'stormClear'],
  bored: ['miniGame', 'generativeArt'],
  neutral: ['cosmicWander'],
};

export function normalizeText(value: string) {
  return value.toLowerCase().trim();
}

export function detectLiveMood(userText: string): MoodCategory {
  const text = normalizeText(userText);
  if (!text) {
    return 'neutral';
  }

  let bestMood: MoodCategory = 'neutral';
  let bestScore = 0;

  for (const [mood, words] of Object.entries(KEYWORD_BANK) as [MoodCategory, string[]][]) {
    const score = words.reduce((sum, word) => sum + (text.includes(word) ? 1 : 0), 0);
    if (score > bestScore) {
      bestMood = mood;
      bestScore = score;
    }
  }

  return bestMood;
}

export function estimateIntensity(userText: string, mood: MoodCategory) {
  const text = normalizeText(userText);
  const punctuationBoost = (text.match(/[!?.]/g) ?? []).length;
  const capsBoost = Math.min(3, (userText.match(/[A-Z]/g) ?? []).length / 5);
  const wordBoost = Math.min(3, userText.split(/\s+/).filter(Boolean).length / 10);
  const moodBoost =
    mood === 'angry' || mood === 'anxious' ? 3 : mood === 'sad' || mood === 'happy' ? 2 : 1;

  return Math.min(10, Math.max(1, Math.round(2 + punctuationBoost + capsBoost + wordBoost + moodBoost)));
}

export function chooseExperience(
  mood: MoodCategory,
  intensity: number,
  submissionCount: number,
): ExperienceType {
  if (submissionCount >= 3) {
    return 'dreamMode';
  }

  const choices = EXPERIENCE_MAP[mood];
  if (choices.length === 1) {
    return choices[0];
  }

  return intensity >= 6 ? choices[0] : choices[1];
}

export function createPowerPhrases(userText: string, mood: MoodCategory) {
  const source = userText.trim() || DEFAULT_MESSAGES[mood];
  const short = source.replace(/\s+/g, ' ').slice(0, 80);

  const phrases = [
    `I can meet ${mood === 'neutral' ? 'this moment' : 'this feeling'} without disappearing inside it.`,
    `There is more to me than what feels loud right now.`,
    `My next small step still counts.`,
    `I am allowed to take up space exactly as I am.`,
    `${short.split(' ').slice(0, 4).join(' ').replace(/[^\w\s]/g, '') || 'This moment'} does not define my whole story.`,
  ];

  return phrases.slice(0, 5);
}

export function getPaletteForMood(mood: MoodCategory) {
  return DEFAULT_PALETTES[mood];
}

export function createFallbackAnalysis(userText: string, submissionCount: number): MoodAnalysis {
  const moodCategory = detectLiveMood(userText);
  const intensity = estimateIntensity(userText, moodCategory);

  return {
    moodCategory,
    intensity,
    tone: MOOD_TONES[moodCategory][submissionCount % MOOD_TONES[moodCategory].length],
    experienceType: chooseExperience(moodCategory, intensity, submissionCount),
    personalizedMessage: DEFAULT_MESSAGES[moodCategory],
    affirmation: DEFAULT_AFFIRMATIONS[moodCategory],
    ambientSound: DEFAULT_SOUND[moodCategory],
    colorPalette: getPaletteForMood(moodCategory),
    powerPhrases: createPowerPhrases(userText, moodCategory),
  };
}

export function createFallbackStory(userText: string, analysis: MoodAnalysis) {
  const seed = userText.trim() || analysis.tone;
  return [
    `The night around you felt like ${analysis.tone}, the kind of quiet that can make every thought sound bigger than it is. So the world in front of you did something kind: it slowed down and let the air soften.`,
    `A lantern appeared at the edge of the path, warm enough to tint the dark with gold. It did not ask you to be different. It only asked you to walk at the exact pace your heart could manage.`,
    `With every step, the ground answered back with a gentler truth. ${seed} was real, yes, but it was not the only thing real. There was also breath, and shelter, and the small mercy of being allowed to pause.`,
    `By the time you reached the glowing window ahead, the room inside already knew your shape. A blanket, a cup of steam, and a chair by the glass waited without judgment, as if they had been saving their softness for you.`,
    `And in that room, the feeling that had seemed endless loosened just enough to let morning in. Not all at once. Just enough for you to remember that even heavy weather eventually learns how to break into light.`,
  ];
}

export function sanitizeHex(value: unknown, fallback: string) {
  if (typeof value !== 'string') {
    return fallback;
  }

  const normalized = value.trim();
  return /^#[0-9a-f]{6}$/i.test(normalized) ? normalized : fallback;
}
