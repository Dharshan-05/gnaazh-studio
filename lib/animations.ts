// Custom easing functions for animations
export const easings = {
  easeOutExpo: [0.16, 1, 0.3, 1] as [number, number, number, number],
  easeInOutCubic: [0.65, 0, 0.35, 1] as [number, number, number, number],
  easeOutCubic: [0.33, 1, 0.68, 1] as [number, number, number, number],
  elegantOut: [0.22, 1, 0.36, 1] as [number, number, number, number],
  gentle: [0.4, 0, 0.2, 1] as [number, number, number, number],
  softBounce: [0.34, 1.56, 0.64, 1] as [number, number, number, number],
  spring: { type: "spring", stiffness: 300, damping: 30 },
}

// Fade up animation (for general content reveal)
export const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: easings.easeOutExpo },
  },
}

// Stagger container (for lists and grids)
export const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
}

// Word reveal container (for titles)
export const wordRevealContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.1,
    },
  },
}

// Word reveal child (individual words)
export const wordRevealChild = {
  hidden: { opacity: 0, y: 30, rotateX: -15 },
  visible: {
    opacity: 1,
    y: 0,
    rotateX: 0,
    transition: {
      duration: 0.5,
      ease: easings.easeOutExpo,
    },
  },
}

// Scroll bounce animation (for scroll indicators)
export const scrollBounce = {
  initial: { y: 0, opacity: 0.5 },
  animate: {
    y: [0, 10, 0],
    opacity: [0.5, 1, 0.5],
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: "easeInOut" as const,
    },
  },
}

// Glow pulse animation (for highlight effects)
export const glowPulse = {
  initial: { scale: 1, opacity: 0.5 },
  animate: {
    scale: [1, 1.1, 1],
    opacity: [0.5, 0.8, 0.5],
    transition: {
      duration: 3,
      repeat: Infinity,
      ease: "easeInOut" as const,
    },
  },
}

// Slide in from left
export const slideInLeft = {
  hidden: { opacity: 0, x: -60 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.7, ease: easings.easeOutExpo },
  },
}

// Slide in from right
export const slideInRight = {
  hidden: { opacity: 0, x: 60 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.7, ease: easings.easeOutExpo },
  },
}

// Scale up animation
export const scaleUp = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.5, ease: easings.easeOutExpo },
  },
}

// Fade in animation (simple opacity)
export const fadeIn = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.6, ease: easings.easeOutExpo },
  },
}

// Alias for fadeUp (commonly used name)
export const fadeInUp = fadeUp
