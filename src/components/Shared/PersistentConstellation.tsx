interface PersistentConstellationProps {
  count: number;
}

export function PersistentConstellation({ count }: PersistentConstellationProps) {
  return (
    <div className="glass fixed right-5 top-5 z-40 w-[150px] px-4 py-3 text-white/80">
      <div className="mb-2 text-[11px] uppercase tracking-[0.35em] text-white/45">Constellation</div>
      <div className="relative h-14">
        {Array.from({ length: Math.min(18, Math.max(count, 1)) }).map((_, index) => (
          <span
            key={`${count}-${index}`}
            className="absolute h-1.5 w-1.5 rounded-full bg-[var(--color-accent)] shadow-[0_0_12px_var(--color-accent)]"
            style={{
              left: `${12 + ((index * 23) % 110)}px`,
              top: `${6 + ((index * 17) % 42)}px`,
              opacity: index < count ? 1 : 0.18,
            }}
          />
        ))}
      </div>
      <p className="text-xs text-white/55">{count} star{count === 1 ? '' : 's'} carried forward</p>
    </div>
  );
}
