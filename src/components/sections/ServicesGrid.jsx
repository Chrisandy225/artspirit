import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import Reveal from "../ui/Reveal";
import SectionHeading from "../ui/SectionHeading";
import IconBadge from "../ui/IconBadge";
import { services } from "../../data/services";

export default function ServicesGrid() {
  return (
    <section className="py-sectionSm md:py-section border-t border-surface-border">
      <div className="container-app">
        <Reveal>
          <SectionHeading
            eyebrow="Nos services"
            title="Des prestations"
            accent="sur mesure."
            description="Chaque prestation est pensée pour un usage précis — studio, rue, ou événement."
          />
        </Reveal>

        <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-px bg-surface-border border border-surface-border">
          {services.map((service, i) => (
            <Reveal key={service.id} delay={i * 80} className="bg-ink p-8 h-full flex flex-col">
              <IconBadge icon={service.icon} className="mb-6" />
              <h3 className="font-display text-2xl text-paper mb-3">{service.title}</h3>
              <p className="text-grey-400 text-sm leading-relaxed mb-5">{service.description}</p>
              <ul className="space-y-2 mb-6">
                {service.highlights.map((h) => (
                  <li key={h} className="flex items-center gap-2 text-sm text-grey-300">
                    <span className="w-1 h-1 bg-brand-red shrink-0" />
                    {h}
                  </li>
                ))}
              </ul>
              <Link
                to="/tarifs"
                className="group mt-auto inline-flex items-center gap-2 text-sm font-medium text-paper hover:text-brand-red transition-colors duration-300 ease-default"
              >
                Voir les tarifs
                <ArrowRight size={15} className="transition-transform duration-300 group-hover:translate-x-0.5" />
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
