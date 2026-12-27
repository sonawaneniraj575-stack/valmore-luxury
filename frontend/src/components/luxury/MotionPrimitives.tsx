import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
  useMotionValue,
  useSpring,
  useInView,
} from 'framer-motion';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

export const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Reliable viewport visibility hook:
 * Observes a stable, non-transformed wrapper element so elements that start
 * clipped (clip-path / overflow-hidden) or offset (translateY / scaleX: 0)
 * NEVER get stuck invisible in IntersectionObserver across browsers + Lenis.
 */
function useReliableReveal(
  ref: React.RefObject<Element | null>,
  immediate: boolean
): boolean {
  const prefersReduced = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: 0.01 });
  const [shown, setShown] = useState(immediate || Boolean(prefersReduced));

  useEffect(() => {
    if (immediate || prefersReduced || inView) {
      setShown(true);
      return;
    }

    const checkPosition = () => {
      if (!ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      if (rect.top < window.innerHeight * 1.15 && rect.bottom > -80) {
        setShown(true);
      }
    };

    checkPosition();
    const timer = window.setTimeout(checkPosition, 250);
    window.addEventListener('scroll', checkPosition, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('scroll', checkPosition);
    };
  }, [ref, immediate, prefersReduced, inView]);

  return shown || inView;
}

/* -------------------------------------------------------------------------- */
/* CurtainImage — Vertical clip-path wipe + slow scale settle (1.08 → 1.0)    */
/* -------------------------------------------------------------------------- */
interface CurtainImageProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  aspectClassName?: string;
  delay?: number;
  parallax?: boolean;
  cursorLabel?: string;
  priority?: boolean;
  onClick?: () => void;
  children?: React.ReactNode;
}

export function CurtainImage({
  src,
  alt,
  className,
  imgClassName,
  aspectClassName = 'aspect-[4/5]',
  delay = 0,
  parallax = false,
  cursorLabel,
  priority = false,
  onClick,
  children,
}: CurtainImageProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const prefersReduced = useReducedMotion();
  const revealed = useReliableReveal(ref, priority);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const parallaxY = useTransform(scrollYProgress, [0, 1], ['-4%', '4%']);

  return (
    <div
      ref={ref}
      onClick={onClick}
      data-cursor={cursorLabel}
      className={cn(
        'relative overflow-hidden bg-[#EAE3D5]',
        aspectClassName,
        onClick && 'cursor-pointer',
        className
      )}
    >
      <motion.div
        className="absolute inset-0 w-full h-full"
        initial={
          prefersReduced
            ? { opacity: 1 }
            : { clipPath: 'inset(100% 0% 0% 0%)' }
        }
        animate={
          revealed
            ? { clipPath: 'inset(0% 0% 0% 0%)' }
            : { clipPath: 'inset(100% 0% 0% 0%)' }
        }
        transition={{
          duration: 1.05,
          delay: priority ? 0 : delay,
          ease: LUXURY_EASE,
        }}
      >
        <motion.img
          src={src}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          style={parallax && !prefersReduced ? { y: parallaxY } : undefined}
          initial={prefersReduced ? { scale: 1 } : { scale: 1.08 }}
          animate={{ scale: parallax ? 1.1 : 1 }}
          transition={{
            duration: 1.3,
            delay: priority ? 0 : delay,
            ease: LUXURY_EASE,
          }}
          className={cn(
            'absolute inset-0 w-full h-full object-cover will-change-transform',
            imgClassName
          )}
        />
      </motion.div>
      {children}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* MaskedText — Line-by-line serif headline reveal behind horizontal mask      */
/* Observes outer Heading tag (never clipped child) + generous descender pad  */
/* -------------------------------------------------------------------------- */
interface MaskedTextProps {
  lines: React.ReactNode[];
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'div';
  className?: string;
  lineClassName?: string;
  delay?: number;
  stagger?: number;
  immediate?: boolean;
}

export function MaskedText({
  lines,
  as = 'h2',
  className,
  lineClassName,
  delay = 0,
  stagger = 0.1,
  immediate = false,
}: MaskedTextProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const prefersReduced = useReducedMotion();
  const revealed = useReliableReveal(ref, immediate);
  const Tag = as;

  return (
    <div ref={ref}>
      <Tag className={className}>
        {lines.map((line, i) => (
          <span
            key={i}
            className="block overflow-hidden py-[0.12em] -my-[0.12em]"
          >
            <motion.span
              className={cn('block will-change-transform', lineClassName)}
              initial={prefersReduced ? { opacity: 0 } : { y: '100%', opacity: 0 }}
              animate={
                revealed
                  ? { y: '0%', opacity: 1 }
                  : prefersReduced
                  ? { opacity: 0 }
                  : { y: '100%', opacity: 0 }
              }
              transition={{
                duration: 0.95,
                delay: revealed ? delay + i * stagger : 0,
                ease: LUXURY_EASE,
              }}
            >
              {line}
            </motion.span>
          </span>
        ))}
      </Tag>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* EditorialReveal — Soft opacity + slight vertical drift                     */
/* -------------------------------------------------------------------------- */
interface EditorialRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  immediate?: boolean;
}

export function EditorialReveal({
  children,
  className,
  delay = 0,
  y = 20,
  immediate = false,
}: EditorialRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const prefersReduced = useReducedMotion();
  const revealed = useReliableReveal(ref, immediate);

  return (
    <div ref={ref} className={className}>
      <motion.div
        initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y }}
        animate={
          revealed
            ? { opacity: 1, y: 0 }
            : prefersReduced
            ? { opacity: 0 }
            : { opacity: 0, y }
        }
        transition={{
          duration: 0.85,
          delay: revealed ? delay : 0,
          ease: LUXURY_EASE,
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* HairlineDivider — 1px rule drawing across horizontally                     */
/* -------------------------------------------------------------------------- */
interface HairlineDividerProps {
  className?: string;
  delay?: number;
  dark?: boolean;
}

export function HairlineDivider({ className, delay = 0, dark = false }: HairlineDividerProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const prefersReduced = useReducedMotion();
  const revealed = useReliableReveal(ref, false);

  return (
    <div ref={ref} className={cn('w-full', className)}>
      <motion.div
        className={cn(
          'h-px w-full origin-left',
          dark ? 'bg-[#FAF8F5]/20' : 'bg-[#1B1917]/15'
        )}
        initial={prefersReduced ? { scaleX: 1 } : { scaleX: 0 }}
        animate={{ scaleX: revealed ? 1 : 0 }}
        transition={{ duration: 1.0, delay: revealed ? delay : 0, ease: LUXURY_EASE }}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* MagneticHairlineLink — Refined underline CTA with subtle pointer pull      */
/* -------------------------------------------------------------------------- */
interface MagneticHairlineLinkProps {
  to?: string;
  onClick?: () => void;
  children: React.ReactNode;
  className?: string;
  fullRule?: boolean;
}

export function MagneticHairlineLink({
  to,
  onClick,
  children,
  className,
  fullRule = false,
}: MagneticHairlineLinkProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const prefersReduced = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 260, damping: 24 });
  const springY = useSpring(y, { stiffness: 260, damping: 24 });

  const handleMouseMove = (e: React.MouseEvent) => {
    if (prefersReduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    x.set(dx * 0.14);
    y.set(dy * 0.18);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  const innerClass = cn(
    'hairline-link',
    fullRule && 'hairline-link-full',
    className
  );

  return (
    <motion.div
      ref={ref}
      style={prefersReduced ? undefined : { x: springX, y: springY }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="inline-block"
    >
      {to ? (
        <Link to={to} onClick={onClick} className={innerClass}>
          {children}
        </Link>
      ) : (
        <button type="button" onClick={onClick} className={innerClass}>
          {children}
        </button>
      )}
    </motion.div>
  );
}
