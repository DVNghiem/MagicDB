import { type Transition, type Variants } from 'framer-motion';

// Spring configs from DESIGN-VISUAL.md
export const springs = {
  buttonPress: { type: 'spring' as const, stiffness: 500, damping: 30 },
  tabSlide: { type: 'spring' as const, stiffness: 400, damping: 30 },
  toastEnter: { type: 'spring' as const, stiffness: 400, damping: 30 },
  modalEnter: { type: 'spring' as const, stiffness: 300, damping: 25 },
  layoutSpring: { type: 'spring' as const, stiffness: 500, damping: 35 },
};

// Variants for reusable animations
export const fadeIn: Transition = {
  duration: 0.3,
  ease: [0, 0, 0.2, 1], // ease-out
};

export const slideUp: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: fadeIn },
};

export const staggerContainer: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
    },
  },
};

export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.2, ease: [0, 0, 0.2, 1] } },
};

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.3, ease: [0, 0, 0.2, 1] } },
};

export const slideInRight: Variants = {
  hidden: { opacity: 0, x: 40 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.25, ease: [0.34, 1.56, 0.64, 1] } },
};

// Page transition wrapper (for App.tsx)
export const pageTransition: Transition = {
  duration: 0.3,
  ease: [0, 0, 0.2, 1],
};