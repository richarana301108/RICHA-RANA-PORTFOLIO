import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChromeFourPointStar, ChromeHeartSculpt } from './ChromeMotifs';

interface SparkleBurst {
  id: number;
  x: number;
  y: number;
  particles: Array<{
    key: string;
    kind: 'heart' | 'star';
    dx: number;
    dy: number;
    scale: number;
    rotate: number;
    delay: number;
  }>;
}

interface ChromeTouchCanvasProps {
  enabled: boolean;
}

export function ChromeTouchCanvas({ enabled }: ChromeTouchCanvasProps) {
  const [bursts, setBursts] = useState<SparkleBurst[]>([]);

  const spawnBurst = useCallback((x: number, y: number) => {
    const id = Date.now() + Math.random();
    const heartCount = Math.random() > 0.45 ? 2 : 1;
    const particles: SparkleBurst['particles'] = [];

    for (let i = 0; i < heartCount; i++) {
      particles.push({
        key: `heart-${i}`,
        kind: 'heart',
        dx: (Math.random() - 0.5) * 60,
        dy: -40 - Math.random() * 44,
        scale: 0.78 + Math.random() * 0.42,
        rotate: (Math.random() - 0.5) * 32,
        delay: i * 0.05,
      });
    }

    for (let s = 0; s < 4; s++) {
      const angle = (Math.PI * 2 * s) / 4 + Math.random() * 0.6;
      const dist = 26 + Math.random() * 34;
      particles.push({
        key: `star-${s}`,
        kind: 'star',
        dx: Math.cos(angle) * dist,
        dy: Math.sin(angle) * dist - 18,
        scale: 0.6 + Math.random() * 0.6,
        rotate: Math.random() * 90,
        delay: s * 0.03,
      });
    }

    setBursts((prev) => [...prev.slice(-7), { id, x, y, particles }]);

    window.setTimeout(() => {
      setBursts((prev) => prev.filter((item) => item.id !== id));
    }, 980);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const handlePointerDown = (e: PointerEvent) => {
      spawnBurst(e.clientX, e.clientY);
    };

    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    return () => window.removeEventListener('pointerdown', handlePointerDown);
  }, [enabled, spawnBurst]);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[90] pointer-events-none overflow-hidden"
    >
      {/* Click / Tap Pink Chrome Hearts & Sparkle Bursts */}
      <AnimatePresence>
        {bursts.map((burst) => (
          <div
            key={burst.id}
            style={{ left: burst.x, top: burst.y }}
            className="fixed -translate-x-1/2 -translate-y-1/2"
          >
            <motion.div
              initial={{ scale: 0.2, opacity: 0.6 }}
              animate={{ scale: 2.1, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="w-8 h-8 -ml-4 -mt-4 rounded-full border border-pink-300/75"
            />

            {burst.particles.map((p) => (
              <motion.div
                key={p.key}
                initial={{ x: 0, y: 0, scale: 0.15, opacity: 0, rotate: 0 }}
                animate={{
                  x: p.dx,
                  y: p.dy,
                  scale: p.scale,
                  opacity: [0, 1, 0.9, 0],
                  rotate: p.rotate,
                }}
                transition={{
                  duration: 0.85,
                  delay: p.delay,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="absolute -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_2px_12px_rgba(244,114,182,0.55)]"
              >
                {p.kind === 'heart' ? (
                  <ChromeHeartSculpt variant="pink" className="w-7 h-7" />
                ) : (
                  <ChromeFourPointStar variant="pink" className="w-4 h-4" />
                )}
              </motion.div>
            ))}
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
}
