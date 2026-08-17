import { ArrowUpRight, Phone } from "lucide-react";
import Reveal from "../ui/Reveal";
import Button from "../ui/Button";
import { PHONE_TEL, PHONE_DISPLAY } from "../../data/contact";

export default function FinalCTA() {
  return (
    <section className="py-sectionSm md:py-section border-t border-surface-border bg-surface-card">
      <div className="container-app text-center">
        <Reveal>
          <h2 className="text-h2 font-display max-w-xl mx-auto">
            Prêt à créer des
            <span className="block italic text-brand-red">souvenirs inoubliables ?</span>
          </h2>
          <p className="mt-4 text-grey-300 max-w-md mx-auto text-[15px] leading-relaxed">
            Réservez votre séance dès aujourd'hui et laissez-nous transformer vos moments en
            images qu'on n'oublie pas.
          </p>
          <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-5">
            <Button to="/reserver" size="lg" icon={ArrowUpRight}>
              Réserver une séance
            </Button>
            <Button href={`tel:${PHONE_TEL}`} variant="ghost" size="lg" icon={Phone}>
              {PHONE_DISPLAY}
            </Button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
