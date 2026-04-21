import { Volume2, VolumeX } from 'lucide-react';

interface AudioToggleProps {
  muted: boolean;
  onToggle: () => void;
}

export function AudioToggle({ muted, onToggle }: AudioToggleProps) {
  const Icon = muted ? VolumeX : Volume2;
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={muted ? 'Unmute ambient audio' : 'Mute ambient audio'}
      className="glass fixed bottom-5 left-5 z-40 flex h-12 w-12 items-center justify-center text-white transition hover:scale-105 hover:bg-white/10"
    >
      <Icon className="h-5 w-5" />
    </button>
  );
}
