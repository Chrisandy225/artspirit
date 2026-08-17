import { useRef } from "react";
import { useScroll, useTransform } from "framer-motion";

/**
 * Parallax léger basé sur la position de scroll de l'élément dans le viewport.
 * Retourne un ref à attacher + une valeur motion `y` à utiliser sur `style={{ y }}`.
 */
export function useParallax(distance = 60) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [distance, -distance]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [1.08, 1, 1.08]);

  return { ref, y, scale };
}
