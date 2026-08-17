import { motion } from "framer-motion";
import clsx from "clsx";

// Carte éditoriale : bordure fine, pas de shadow prononcée, pas de translation lourde.
// Le hover se contente de faire passer la bordure en rouge — discret, pas de "carte qui flotte".
export default function Card({ children, className, hover = true, ...props }) {
  return (
    <motion.div
      className={clsx(
        "rounded-card border border-surface-border bg-surface-card p-6 md:p-8 transition-colors duration-300 ease-default",
        hover && "hover:border-brand-red/40",
        className
      )}
      {...props}
    >
      {children}
    </motion.div>
  );
}
