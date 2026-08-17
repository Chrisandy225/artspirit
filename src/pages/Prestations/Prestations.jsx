import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Reveal from "../../components/ui/Reveal";
import Badge from "../../components/ui/Badge";
import IconBadge from "../../components/ui/IconBadge";
import FinalCTA from "../../components/sections/FinalCTA";
import { services } from "../../data/services";

export default function Prestations() {
  return (
    <>
      <section className="py-20 md:py-28">
        <div className="container-app text-center">
          <Reveal>
            <Badge className="mb-4">NOS PRESTATIONS</Badge>
            <h1 className="text-h1 max-w-2xl mx-auto">
              Chaque projet mérite
              <span className="block text-brand-red">son propre univers</span>
            </h1>
          </Reveal>
        </div>
      </section>

      <section className="container-app pb-section space-y-8">
        {services.map((service, i) => (
          <Reveal key={service.id} delay={i * 100}>
            <div className="rounded-card border border-surface-border bg-surface-card p-8 md:p-10 grid md:grid-cols-[auto_1fr_auto] gap-8 items-center">
              <IconBadge icon={service.icon} size="lg" />
              <div>
                <h2 className="font-display text-2xl md:text-3xl text-paper mb-3">
                  {service.title}
                </h2>
                <p className="text-grey-400 leading-relaxed mb-4 max-w-2xl">
                  {service.description}
                </p>
                <div className="flex flex-wrap gap-4">
                  {service.highlights.map((h) => (
                    <span key={h} className="flex items-center gap-2 text-sm text-grey-300">
                      <span className="w-1.5 h-1.5 rounded-full bg-brand-red" />
                      {h}
                    </span>
                  ))}
                </div>
              </div>
              <Link
                to="/tarifs"
                className="inline-flex items-center gap-2 text-sm font-semibold text-paper hover:text-brand-red transition-colors duration-300 ease-default shrink-0"
              >
                Voir les tarifs <ArrowRight size={16} />
              </Link>
            </div>
          </Reveal>
        ))}
      </section>

      <FinalCTA />
    </>
  );
}
