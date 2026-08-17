import { ArrowUpRight, Check } from "lucide-react";
import Reveal from "../ui/Reveal";
import SectionHeading from "../ui/SectionHeading";
import Button from "../ui/Button";
import { PACKS, formatFCFA } from "../../data/pricing";

export default function PricingTeaser() {
  const featured = PACKS.studio.slice(0, 3);

  return (
    <section className="py-sectionSm md:py-section border-t border-surface-border">
      <div className="container-app">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <Reveal>
            <SectionHeading
              eyebrow="Tarifs"
              title="Des formules"
              accent="pour chaque besoin."
              className="max-w-md"
            />
          </Reveal>
          <Reveal delay={100}>
            <Button to="/tarifs" variant="ghost" icon={ArrowUpRight} className="!px-0 shrink-0">
              Voir tous les tarifs
            </Button>
          </Reveal>
        </div>

        <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-px bg-surface-border border border-surface-border items-stretch">
          {featured.map((pack, i) => (
            <Reveal key={pack.id} delay={i * 80} className="bg-ink p-8 h-full flex flex-col relative">
              {pack.recommended && (
                <span className="absolute top-0 right-0 text-caption text-brand-red uppercase px-3 py-2">
                  Recommandé
                </span>
              )}
              <h3 className="font-display text-2xl text-paper">{pack.name}</h3>
              <p className="text-sm text-grey-400 mt-1">{pack.subtitle}</p>
              <div className="mt-6 pb-6 border-b border-surface-border">
                <span className="font-display text-3xl text-paper">{formatFCFA(pack.price)}</span>
              </div>
              <ul className="mt-6 space-y-3 mb-8">
                {pack.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-grey-300">
                    <Check size={15} className="text-brand-red shrink-0 mt-0.5" />
                    {f}
                  </li>
                ))}
              </ul>
              <Button to={`/reserver?service=studio:${pack.id}`} icon={ArrowUpRight} className="mt-auto w-full justify-center">
                Réserver
              </Button>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
