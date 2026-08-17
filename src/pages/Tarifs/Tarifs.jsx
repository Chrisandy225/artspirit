import { useState } from "react";
import { Check, ArrowRight } from "lucide-react";
import clsx from "clsx";
import Reveal from "../../components/ui/Reveal";
import Badge from "../../components/ui/Badge";
import Tabs from "../../components/ui/Tabs";
import Button from "../../components/ui/Button";
import { CATEGORIES, PACKS, formatFCFA } from "../../data/pricing";

export default function Tarifs() {
  const [activeCategory, setActiveCategory] = useState(CATEGORIES[0].id);
  const packs = PACKS[activeCategory] || [];
  const categoryLabel = CATEGORIES.find((c) => c.id === activeCategory)?.label;

  return (
    <>
      <section className="py-20 md:py-24 text-center">
        <div className="container-app">
          <Reveal>
            <Badge className="mb-4">TARIFS</Badge>
            <h1 className="text-h1 max-w-2xl mx-auto">
              Nos
              <span className="block text-brand-red">Tarifs</span>
            </h1>
            <p className="mt-4 text-grey-300 max-w-xl mx-auto">
              Découvrez nos forfaits par catégorie, adaptés à tous vos événements et besoins.
            </p>
          </Reveal>

          <div className="mt-10">
            <Tabs items={CATEGORIES} activeId={activeCategory} onChange={setActiveCategory} />
          </div>
        </div>
      </section>

      <section className="container-app pb-section">
        <Reveal>
          <h2 className="font-display text-2xl md:text-3xl text-paper text-center mb-2">
            {categoryLabel}
          </h2>
          <p className="text-center text-grey-400 text-sm mb-12">
            Nos formules {categoryLabel?.toLowerCase()} sur mesure
          </p>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {packs.map((pack, i) => (
            <Reveal key={pack.id} delay={i * 80}>
              <div
                className={clsx(
                  "rounded-card border p-7 h-full flex flex-col",
                  pack.recommended
                    ? "border-brand-red bg-surface-card shadow-glow"
                    : "border-surface-border bg-surface-card"
                )}
              >
                {pack.recommended && (
                  <span className="self-start mb-4 inline-flex items-center gap-1 rounded-pill bg-brand-red px-3 py-1 text-xs font-semibold text-white">
                    ⭐ Recommandé
                  </span>
                )}
                <h3 className="font-display text-xl text-paper">{pack.name}</h3>
                <p className="text-xs text-grey-400 mt-1 mb-5">{pack.subtitle}</p>

                <div className="rounded-2xl bg-brand-redSoft px-4 py-3 flex items-baseline gap-1 mb-5">
                  <span className="font-display text-2xl font-semibold text-brand-red">
                    {formatFCFA(pack.price)}
                  </span>
                </div>

                <ul className="space-y-2.5 mb-5">
                  {pack.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-xs text-grey-300">
                      <Check size={14} className="text-brand-red shrink-0 mt-0.5" />
                      {f}
                    </li>
                  ))}
                </ul>

                {pack.note && (
                  <span className="self-start mb-5 text-[11px] rounded-pill border border-surface-border px-3 py-1 text-grey-400">
                    {pack.note}
                  </span>
                )}

                <Button
                  to={`/reserver?service=${activeCategory}:${pack.id}`}
                  icon={ArrowRight}
                  className="mt-auto w-full justify-center"
                >
                  Réserver
                </Button>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal>
          <div className="mt-14 rounded-card border border-surface-border bg-surface-card p-10 text-center">
            <h3 className="font-display text-2xl text-paper mb-2">
              Besoin d'un pack sur mesure ?
            </h3>
            <p className="text-grey-400 text-sm mb-6 max-w-md mx-auto">
              Composez vous-même votre formule idéale avec notre configurateur interactif.
            </p>
            <Button to="/creer-pack" icon={ArrowRight}>
              Créer mon pack
            </Button>
          </div>
        </Reveal>
      </section>
    </>
  );
}
