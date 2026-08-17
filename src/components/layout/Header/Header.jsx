import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu } from "lucide-react";
import clsx from "clsx";
import { NAV_LINKS } from "../../../data/navigation";
import { useScrollHeader } from "../../../hooks/useScrollHeader";
import Button from "../../ui/Button";
import Logo from "../../ui/Logo";
import MobileMenu from "../MobileMenu/MobileMenu";

export default function Header() {
  const scrolled = useScrollHeader();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <header
        className={clsx(
          "fixed top-0 inset-x-0 z-40 transition-colors duration-300 ease-default",
          scrolled ? "bg-ink/90 backdrop-blur-md border-b border-surface-border" : "bg-transparent"
        )}
      >
        <div className="container-app flex items-center justify-between h-20">
          <Link to="/" aria-label="Art Spirit — retour à l'accueil">
            <Logo size="md" />
          </Link>

          <nav className="hidden lg:flex items-center gap-9">
            {NAV_LINKS.slice(0, -1).map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  clsx(
                    "relative text-caption uppercase py-1 transition-colors duration-300 ease-default group",
                    isActive ? "text-brand-red" : "text-grey-400 hover:text-paper"
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {link.label}
                    <span
                      className={clsx(
                        "absolute left-0 -bottom-0.5 h-px bg-brand-red transition-all duration-300 ease-default",
                        isActive ? "w-full" : "w-0 group-hover:w-full"
                      )}
                    />
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="hidden lg:block">
            <Button to="/reserver" size="md">
              Réserver
            </Button>
          </div>

          <button
            onClick={() => setMenuOpen(true)}
            className="lg:hidden text-paper p-2"
            aria-label="Ouvrir le menu"
          >
            <Menu size={26} />
          </button>
        </div>
      </header>

      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
}
