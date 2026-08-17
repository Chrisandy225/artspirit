import { Link } from "react-router-dom";
import { Mail } from "lucide-react";
import { NAV_LINKS } from "../../../data/navigation";
import { CONTACT_INFO, PHONE_DISPLAY } from "../../../data/contact";
import Logo from "../../ui/Logo";

export default function Footer() {
  return (
    <footer className="border-t border-surface-border bg-ink">
      <div className="container-app py-16 grid grid-cols-1 md:grid-cols-3 gap-12">
        <div>
          <Link to="/" className="inline-block mb-4">
            <Logo size="md" />
          </Link>
          <p className="text-grey-400 text-sm leading-relaxed max-w-xs">
            Studio de photographie professionnel à Abidjan. Capturons ensemble l'essence de
            chaque moment avec passion et créativité.
          </p>
        </div>

        <div>
          <h4 className="font-display text-xl italic text-paper mb-4">Navigation</h4>
          <ul className="space-y-2.5">
            {NAV_LINKS.map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  className="text-grey-400 text-sm hover:text-brand-red transition-colors duration-300 ease-default"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="font-display text-xl italic text-paper mb-4">Contact</h4>
          <ul className="space-y-2.5 text-sm text-grey-400">
            <li>{CONTACT_INFO.address}</li>
            <li>{PHONE_DISPLAY}</li>
            <li>{CONTACT_INFO.email}</li>
          </ul>
          <div className="flex gap-4 mt-6">
            <a
              href={CONTACT_INFO.socials.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="text-grey-400 hover:text-brand-red transition-colors duration-300 ease-default"
              aria-label="Instagram"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="2" width="20" height="20" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" />
              </svg>
            </a>
            <a
              href={`mailto:${CONTACT_INFO.email}`}
              className="text-grey-400 hover:text-brand-red transition-colors duration-300 ease-default"
              aria-label="Email"
            >
              <Mail size={18} strokeWidth={1.5} />
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-surface-border py-6">
        <p className="text-center text-caption text-grey-500 uppercase">
          © {new Date().getFullYear()} Art Spirit Studio — Tous droits réservés
        </p>
      </div>
    </footer>
  );
}
