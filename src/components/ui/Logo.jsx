import clsx from "clsx";
import { Link } from "react-router-dom";

const SIZES = {
  sm: "h-6",
  md: "h-8",
  lg: "h-10",
};

/**
 * Logo Art Spirit — image raster officielle (public/logo-art-spirit.png), fond transparent.
 * Le fichier est noir/rouge sur transparent : lisible sur fond clair. Sur fond très sombre
 * (hero, footer), on applique un léger fond clair arrondi pour garder le logo net et lisible —
 * évite de devoir maintenir une variante blanche séparée tant que le studio n'a pas fourni
 * une version light du fichier source.
 *
 * - variant="dark"  : usage par défaut, sur fond clair ou header semi-transparent
 * - variant="light" : sur fond sombre plein (footer sombre, hero photo)
 */
export default function Logo({ variant = "dark", size = "md", className }) {
  const height = SIZES[size];

  return (
    <span
      className={clsx(
        "inline-flex items-center",
        variant === "light" && "bg-paper/95 rounded-md px-2 py-1",
        className
      )}
      role="img"
      aria-label="Art Spirit"
    >
      <img src="/logo-art-spirit.png" alt="Art Spirit" className={clsx("w-auto object-contain", height)} />
    </span>
  );
}

export function LogoLink({ variant = "dark", size = "md", className }) {
  return (
    <Link to="/" className="inline-flex items-center" aria-label="Art Spirit — retour à l'accueil">
      <Logo variant={variant} size={size} className={className} />
    </Link>
  );
}
