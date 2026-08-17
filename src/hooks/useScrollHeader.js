import { useEffect, useState } from "react";

/**
 * Retourne true dès que la page a été scrollée au-delà d'un seuil donné.
 * Utilisé pour donner un style "solide" au header au scroll.
 */
export function useScrollHeader(threshold = 24) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > threshold);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [threshold]);

  return scrolled;
}
