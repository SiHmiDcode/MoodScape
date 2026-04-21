import { Suspense, lazy } from 'react';
import type { ExperienceProps } from '@/types';

const RainWorld = lazy(() => import('./SadComfort/RainWorld'));
const ComfortStory = lazy(() => import('./SadComfort/ComfortStory'));
const BreathingOrb = lazy(() => import('./Anxious/BreathingOrb'));
const CalmRipples = lazy(() => import('./Anxious/CalmRipples'));
const StarConstellation = lazy(() => import('./Doubtful/StarConstellation'));
const MirrorWords = lazy(() => import('./Doubtful/MirrorWords'));
const ConfettiWorld = lazy(() => import('./Happy/ConfettiWorld'));
const BubbleGame = lazy(() => import('./Happy/BubbleGame'));
const PunchBag = lazy(() => import('./Angry/PunchBag'));
const StormClear = lazy(() => import('./Angry/StormClear'));
const MiniGame = lazy(() => import('./Bored/MiniGame'));
const GenerativeArt = lazy(() => import('./Bored/GenerativeArt'));
const CosmicWander = lazy(() => import('./Neutral/CosmicWander'));
const DreamMode = lazy(() => import('./DreamMode/DreamMode'));

const components = {
  rainWorld: RainWorld,
  comfortStory: ComfortStory,
  breathingOrb: BreathingOrb,
  calmRipples: CalmRipples,
  starConstellation: StarConstellation,
  mirrorWords: MirrorWords,
  confettiWorld: ConfettiWorld,
  bubbleGame: BubbleGame,
  punchBag: PunchBag,
  stormClear: StormClear,
  miniGame: MiniGame,
  generativeArt: GenerativeArt,
  cosmicWander: CosmicWander,
  dreamMode: DreamMode,
};

export default function ExperienceRouter(props: ExperienceProps) {
  const Component = components[props.analysis.experienceType];

  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-white">
          <div className="glass px-6 py-4 text-sm uppercase tracking-[0.35em] text-white/60">
            Loading experience...
          </div>
        </div>
      }
    >
      <Component {...props} />
    </Suspense>
  );
}
