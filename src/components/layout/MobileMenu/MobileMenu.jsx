import { NavLink } from "react-router-dom";
import { X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import clsx from "clsx";
import { NAV_LINKS } from "../../../data/navigation";
import Button from "../../ui/Button";
import Logo from "../../ui/Logo";

export default function MobileMenu({ open, onClose }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-ink lg:hidden"
        >
          <div className="container-app flex items-center justify-between h-20">
            <Logo size="md" />
            <button onClick={onClose} className="p-2 text-paper" aria-label="Fermer le menu">
              <X size={28} />
            </button>
          </div>

          <motion.nav
            initial="hidden"
            animate="show"
            variants={{
              hidden: {},
              show: { transition: { staggerChildren: 0.06, delayChildren: 0.1 } },
            }}
            className="container-app flex flex-col gap-1 mt-8"
          >
            {NAV_LINKS.map((link) => (
              <motion.div
                key={link.to}
                variants={{
                  hidden: { opacity: 0, y: 12 },
                  show: { opacity: 1, y: 0 },
                }}
              >
                <NavLink
                  to={link.to}
                  onClick={onClose}
                  className={({ isActive }) =>
                    clsx(
                      "block py-4 font-display text-3xl border-b border-surface-border transition-colors duration-300 ease-default",
                      isActive ? "text-brand-red" : "text-paper"
                    )
                  }
                >
                  {link.label}
                </NavLink>
              </motion.div>
            ))}
          </motion.nav>

          <div className="container-app mt-10">
            <Button to="/reserver" onClick={onClose} className="w-full" size="lg">
              Réserver
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
