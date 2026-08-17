import { Link } from "react-router-dom";
import clsx from "clsx";

// Boutons éditoriaux : pas de pill, pas de glow, pas de scale au hover.
// Juste une transition de couleur/fond sobre (300ms) + très léger déplacement de l'icône.
const VARIANTS = {
  primary: "bg-paper text-ink hover:bg-brand-red hover:text-white",
  outline: "bg-transparent border border-paper text-paper hover:bg-paper hover:text-ink",
  light: "bg-white text-paper border border-white hover:bg-transparent hover:text-white",
  ghost: "bg-transparent text-paper hover:text-brand-red",
};

const SIZES = {
  md: "px-6 py-3 text-sm",
  lg: "px-8 py-3.5 text-sm",
};

/**
 * Bouton rectangulaire, bords nets, micro-interaction discrète (couleur + léger
 * décalage de l'icône) plutôt qu'un scale sur tout le bouton.
 * Rendu en <Link> si `to` est fourni, en <a> si `href` est fourni, sinon en <button>.
 */
export default function Button({
  children,
  variant = "primary",
  size = "md",
  to,
  href,
  icon: Icon,
  iconPosition = "right",
  className,
  ...props
}) {
  const classes = clsx(
    "group inline-flex items-center justify-center gap-2 font-medium tracking-wide transition-colors duration-300 ease-default whitespace-nowrap",
    VARIANTS[variant],
    SIZES[size],
    className
  );

  const content = (
    <>
      {Icon && iconPosition === "left" && (
        <Icon size={16} className="transition-transform duration-300 group-hover:-translate-x-0.5" />
      )}
      {children}
      {Icon && iconPosition === "right" && (
        <Icon size={16} className="transition-transform duration-300 group-hover:translate-x-0.5" />
      )}
    </>
  );

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {content}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={classes} {...props}>
        {content}
      </a>
    );
  }

  return (
    <button className={classes} {...props}>
      {content}
    </button>
  );
}
