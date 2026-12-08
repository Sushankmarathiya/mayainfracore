import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useScroll,
  useSpring,
  useInView,
  useMotionValue,
  useTransform,
  animate
} from 'framer-motion';

export const LUXURY_EASE = [0.22, 1, 0.36, 1];

export const SPRING_SNAPPY = {
  type: 'spring',
  stiffness: 380,
  damping: 28
};

export const SPRING_GENTLE = {
  type: 'spring',
  stiffness: 200,
  damping: 24
};

/**
 * Top Scroll Progress Indicator
 */
export const ScrollProgressBar = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001
  });

  return (
    <motion.div
      style={{
        scaleX,
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: '3px',
        background: 'linear-gradient(90deg, #d97706, #fbbf24, #d97706)',
        transformOrigin: '0%',
        zIndex: 9999,
        pointerEvents: 'none'
      }}
    />
  );
};

/**
 * Route Page Transition Wrapper with subtle depth & blur glide
 */
export const PageTransition = ({ children }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16, filter: 'blur(4px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      exit={{ opacity: 0, y: -12, filter: 'blur(4px)' }}
      transition={{ duration: 0.42, ease: LUXURY_EASE }}
    >
      {children}
    </motion.div>
  );
};

/**
 * Kinetic Word-by-Word Editorial Headline Reveal
 */
export const KineticHeadline = ({ text, accentWord = '', style = {}, className = '' }) => {
  const words = text.split(' ');
  return (
    <motion.span
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: {
          transition: { staggerChildren: 0.065, delayChildren: 0.08 }
        }
      }}
      style={{ display: 'inline-block', ...style }}
      className={className}
    >
      {words.map((word, idx) => {
        const isAccent = accentWord && word.toLowerCase().includes(accentWord.toLowerCase());
        return (
          <span
            key={idx}
            style={{
              display: 'inline-block',
              overflow: 'hidden',
              verticalAlign: 'bottom',
              marginRight: '0.28em'
            }}
          >
            <motion.span
              variants={{
                hidden: { y: '110%', opacity: 0, rotateZ: 2 },
                visible: {
                  y: '0%',
                  opacity: 1,
                  rotateZ: 0,
                  transition: { duration: 0.6, ease: LUXURY_EASE }
                }
              }}
              style={{
                display: 'inline-block',
                color: isAccent ? 'var(--accent-light)' : 'inherit'
              }}
            >
              {word}
            </motion.span>
          </span>
        );
      })}
    </motion.span>
  );
};

/**
 * Interactive 3D Perspective Tilt Card with Cursor Specular Glow
 */
export const Tilt3DCard = ({ children, className = '', style = {}, maxTilt = 6 }) => {
  const cardRef = useRef(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const [spotPos, setSpotPos] = useState({ x: 50, y: 50, active: false });

  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [maxTilt, -maxTilt]), {
    stiffness: 260,
    damping: 22
  });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-maxTilt, maxTilt]), {
    stiffness: 260,
    damping: 22
  });

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    mouseX.set(px - 0.5);
    mouseY.set(py - 0.5);
    setSpotPos({ x: px * 100, y: py * 100, active: true });
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
    setSpotPos((prev) => ({ ...prev, active: false }));
  };

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      whileHover={{ y: -8 }}
      transition={SPRING_SNAPPY}
      style={{
        rotateX,
        rotateY,
        transformPerspective: 900,
        position: 'relative',
        ...style
      }}
      className={className}
    >
      {children}
      {/* Specular cursor sheen */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: 'inherit',
          pointerEvents: 'none',
          opacity: spotPos.active ? 1 : 0,
          transition: 'opacity 0.25s ease',
          background: `radial-gradient(360px circle at ${spotPos.x}% ${spotPos.y}%, rgba(251, 191, 36, 0.14), transparent 65%)`,
          zIndex: 5
        }}
      />
    </motion.div>
  );
};

/**
 * Ambient Day/Night Sky Particles for Hero & Auth backdrops
 */
export const FloatingAmbientParticles = ({ isDark = false }) => {
  const stars = [
    { top: '14%', left: '12%', delay: '0s' },
    { top: '24%', left: '28%', delay: '1.2s' },
    { top: '18%', left: '72%', delay: '0.6s' },
    { top: '34%', left: '84%', delay: '2.1s' },
    { top: '62%', left: '18%', delay: '1.7s' },
    { top: '70%', left: '78%', delay: '0.9s' },
    { top: '42%', left: '54%', delay: '2.6s' }
  ];

  return (
    <>
      <div
        className="hero-glow-orb"
        style={{
          width: '340px',
          height: '340px',
          top: '-70px',
          right: '8%',
          background: isDark ? 'rgba(245, 158, 11, 0.25)' : 'rgba(251, 191, 36, 0.36)',
          zIndex: 1
        }}
      />
      <div
        className="hero-glow-orb"
        style={{
          width: '280px',
          height: '280px',
          bottom: '6%',
          left: '5%',
          background: isDark ? 'rgba(59, 130, 246, 0.22)' : 'rgba(217, 119, 6, 0.2)',
          animationDelay: '3s',
          zIndex: 1
        }}
      />
      {isDark &&
        stars.map((s, idx) => (
          <div
            key={idx}
            className="hero-star"
            style={{ top: s.top, left: s.left, animationDelay: s.delay, zIndex: 1 }}
          />
        ))}
    </>
  );
};

/**
 * Scroll-Triggered Viewport Reveal
 */
export const ScrollReveal = ({
  children,
  direction = 'up',
  delay = 0,
  duration = 0.58,
  distance = 28,
  style = {},
  className = ''
}) => {
  const offsets = {
    up: { y: distance, x: 0 },
    down: { y: -distance, x: 0 },
    left: { x: distance, y: 0 },
    right: { x: -distance, y: 0 },
    none: { x: 0, y: 0 }
  };

  const initialOffset = offsets[direction] || offsets.up;

  return (
    <motion.div
      initial={{ opacity: 0, ...initialOffset }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration, delay, ease: LUXURY_EASE }}
      style={style}
      className={className}
    >
      {children}
    </motion.div>
  );
};

/**
 * Staggered Children Grid Container
 */
export const StaggerContainer = ({
  children,
  staggerDelay = 0.08,
  delayChildren = 0.05,
  className = '',
  style = {}
}) => {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.08 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: staggerDelay,
            delayChildren
          }
        }
      }}
      className={className}
      style={style}
    >
      {children}
    </motion.div>
  );
};

/**
 * Staggered Child Item
 */
export const StaggerItem = ({ children, className = '', style = {} }) => {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 26, scale: 0.97 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: { duration: 0.5, ease: LUXURY_EASE }
        }
      }}
      className={className}
      style={style}
    >
      {children}
    </motion.div>
  );
};

/**
 * Animated Number Counter (Counts smoothly when visible)
 */
export const AnimatedCounter = ({
  value = 0,
  prefix = '',
  suffix = '',
  duration = 1.4,
  formatFn = null
}) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.3 });
  const [displayVal, setDisplayVal] = useState(0);

  useEffect(() => {
    if (!isInView) return;
    const target = Number(value) || 0;
    const controls = animate(0, target, {
      duration,
      ease: LUXURY_EASE,
      onUpdate: (latest) => setDisplayVal(Math.round(latest))
    });
    return () => controls.stop();
  }, [isInView, value, duration]);

  const formatted = formatFn ? formatFn(displayVal) : displayVal.toLocaleString('en-IN');

  return (
    <span ref={ref}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
};
