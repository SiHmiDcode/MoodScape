import { useEffect, useState } from 'react';

export function CustomCursor() {
  const [point, setPoint] = useState({ x: 0, y: 0, visible: false });

  useEffect(() => {
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    if (isTouch) {
      return undefined;
    }

    const handleMove = (event: MouseEvent) => {
      setPoint({ x: event.clientX, y: event.clientY, visible: true });
    };
    const hide = () => setPoint((current) => ({ ...current, visible: false }));

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseleave', hide);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseleave', hide);
    };
  }, []);

  if (!point.visible) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[100] h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/30 bg-white/10 shadow-[0_0_30px_var(--color-accent)] transition-transform duration-150"
      style={{
        transform: `translate3d(${point.x}px, ${point.y}px, 0) translate(-50%, -50%)`,
      }}
    />
  );
}
