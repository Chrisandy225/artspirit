import { motion } from "framer-motion";

// Variantes d'apparition — volontairement discrètes : un léger déplacement (8-16px),
// jamais de scale ou de blur prononcés qui donneraient une impression de template animé.
const VARIANTS = {
  "fade-up": {
    hidden: { opacity: 0, y: 14 },
    show: { opacity: 1, y: 0 },
  },
  "slide-left": {
    hidden: { opacity: 0, x: 16 },
    show: { opacity: 1, x: 0 },
  },
  "slide-right": {
    hidden: { opacity: 0, x: -16 },
    show: { opacity: 1, x: 0 },
  },
  "fade-in": {
    hidden: { opacity: 0 },
    show: { opacity: 1 },
  },
};

/**
 * Wrapper d'animation au scroll. Usage : <Reveal variant="fade-up"><Card /></Reveal>
 * Durée 300-700ms, ease doux — la fluidité doit se sentir sans se remarquer.
 */
export default function Reveal({
  children,
  delay = 0,
  variant = "fade-up",
  duration = 0.6,
  className,
  as: Tag = "div",
}) {
  const MotionTag = motion[Tag] || motion.div;
  const variants = VARIANTS[variant] || VARIANTS["fade-up"];

  return (
    <MotionTag
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-80px" }}
      variants={variants}
      transition={{ duration, delay: delay / 1000, ease: [0.4, 0, 0.2, 1] }}
    >
      {children}
    </MotionTag>
  );
}
