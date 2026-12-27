import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring, AnimatePresence } from 'framer-motion';
import { LUXURY_EASE } from './MotionPrimitives';

export function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [label, setLabel] = useState<string | null>(null);
  const [isInteractive, setIsInteractive] = useState(false);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  const ringX = useSpring(mouseX, { stiffness: 320, damping: 32, mass: 0.55 });
  const ringY = useSpring(mouseY, { stiffness: 320, damping: 32, mass: 0.55 });

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reduced) return;

    setEnabled(true);

    const onMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      if (!visible) setVisible(true);

      const target = e.target as HTMLElement | null;
      if (!target) return;

      const cursorEl = target.closest('[data-cursor]') as HTMLElement | null;
      if (cursorEl) {
        setLabel(cursorEl.getAttribute('data-cursor'));
        setIsInteractive(true);
        return;
      }

      setLabel(null);
      const interactiveEl = target.closest('a, button, [role="button"], input, textarea, select');
      setIsInteractive(Boolean(interactiveEl));
    };

    const onLeave = () => setVisible(false);
    const onEnter = () => setVisible(true);

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    document.addEventListener('mouseenter', onEnter);

    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      document.removeEventListener('mouseenter', onEnter);
    };
  }, [mouseX, mouseY, visible]);

  if (!enabled) return null;

  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 left-0 z-[120] pointer-events-none hidden lg:flex items-center justify-center"
      style={{
        x: ringX,
        y: ringY,
        translateX: '-50%',
        translateY: '-50%',
      }}
      animate={{
        opacity: visible ? 1 : 0,
      }}
      transition={{ duration: 0.25 }}
    >
      <motion.div
        className="flex items-center justify-center rounded-full border border-[#C5A880]/70 backdrop-blur-[2px]"
        animate={{
          width: label ? 92 : isInteractive ? 40 : 22,
          height: label ? 92 : isInteractive ? 40 : 22,
          backgroundColor: label
            ? 'rgba(20, 19, 17, 0.86)'
            : isInteractive
            ? 'rgba(197, 168, 128, 0.12)'
            : 'rgba(197, 168, 128, 0)',
          borderColor: label
            ? 'rgba(197, 168, 128, 0.85)'
            : isInteractive
            ? 'rgba(197, 168, 128, 0.9)'
            : 'rgba(197, 168, 128, 0.55)',
        }}
        transition={{ duration: 0.4, ease: LUXURY_EASE }}
      >
        <AnimatePresence mode="wait">
          {label ? (
            <motion.span
              key={label}
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85 }}
              transition={{ duration: 0.22, ease: LUXURY_EASE }}
              className="text-[9px] uppercase tracking-[0.24em] text-[#FAF8F5] font-medium select-none"
            >
              {label}
            </motion.span>
          ) : (
            <motion.span
              key="dot"
              initial={{ opacity: 0 }}
              animate={{ opacity: isInteractive ? 0 : 1 }}
              exit={{ opacity: 0 }}
              className="w-1 h-1 rounded-full bg-[#C5A880]"
            />
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}
