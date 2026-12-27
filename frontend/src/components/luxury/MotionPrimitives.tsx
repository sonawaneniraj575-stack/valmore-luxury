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

/* -------------------------------------------------------------------------- */
/* CurtainImage — Vertical clip-path wipe + slow scale settle (1.08 → 1.0)    */
/* Uses absolute inset-0 + reliable useInView (amount: 'some') + safety reveal*/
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
  const isInView = useInView(ref, { once: true, amount: 'some' });
  const [forceShown, setForceShown] = useState(priority);

  // Failsafe so no image can ever remain clipped off-screen in any browser/scroll engine
  useEffect(() => {
    if (isInView || priority) {
      setForceShown(true);
      return;
    }
    const timer = window.setTimeout(() => {
      if (!ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      if (rect.top < window.innerHeight * 1.4 && rect.bottom > -100) {
        setForceShown(true);
      }
    }, 350);
    return () => window.clearTimeout(timer);
  }, [isInView, priority]);

  const revealed = prefersReduced || priority || isInView || forceShown;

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
          duration: 1.1,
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
            duration: 1.35,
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
  stagger = 0.11,
  immediate = false,
}: MaskedTextProps) {
  const prefersReduced = useReducedMotion();
  const Tag = as;

  return (
    <Tag className={className}>
      {lines.map((line, i) => (
        <span
          key={i}
          className="block overflow-hidden pb-[0.06em] -mb-[0.06em]"
        >
          <motion.span
            className={cn('block will-change-transform', lineClassName)}
            initial={prefersReduced ? { opacity: 0 } : { y: '105%', opacity: 0.01 }}
            animate={
              immediate
                ? prefersReduced
                  ? { opacity: 1 }
                  : { y: '0%', opacity: 1 }
                : undefined
            }
            whileInView={
              !immediate
                ? prefersReduced
                  ? { opacity: 1 }
                  : { y: '0%', opacity: 1 }
                : undefined
            }
            viewport={{ once: true, amount: 'some' }}
            transition={{
              duration: 1.0,
              delay: delay + i * stagger,
              ease: LUXURY_EASE,
            }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </Tag>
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
  y = 22,
  immediate = false,
}: EditorialRevealProps) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y }}
      animate={
        immediate
          ? prefersReduced
            ? { opacity: 1 }
            : { opacity: 1, y: 0 }
          : undefined
      }
      whileInView={
        !immediate
          ? prefersReduced
            ? { opacity: 1 }
            : { opacity: 1, y: 0 }
          : undefined
      }
      viewport={{ once: true, amount: 'some' }}
      transition={{
        duration: 0.9,
        delay,
        ease: LUXURY_EASE,
      }}
    >
      {children}
    </motion.div>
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
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      className={cn(
        'h-px w-full origin-left',
        dark ? 'bg-[#FAF8F5]/18' : 'bg-[#1B1917]/15',
        className
      )}
      initial={prefersReduced ? { scaleX: 1 } : { scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 1.15, delay, ease: LUXURY_EASE }}
    />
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
