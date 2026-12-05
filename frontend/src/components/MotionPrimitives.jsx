import React, { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useSpring, useInView, animate } from 'framer-motion';

export const LUXURY_EASE = [0.22, 1, 0.36, 1];

export const SPRING_SNAPPY = {
  type: 'spring',
  stiffness: 380,
  damping: 28
};

export const SPRING_GENTLE = {
  type: 'spring',
  stiffness: 220,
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
 * Route Page Transition Wrapper
 */
export const PageTransition = ({ children }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.38, ease: LUXURY_EASE }}
    >
      {children}
    </motion.div>
  );
};

/**
 * Scroll-Triggered Viewport Reveal
 */
export const ScrollReveal = ({
  children,
  direction = 'up',
  delay = 0,
  duration = 0.55,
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
        hidden: { opacity: 0, y: 24, scale: 0.98 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: { duration: 0.48, ease: LUXURY_EASE }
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
