import { Star } from "lucide-react";
import Reveal from "../ui/Reveal";
import SectionHeading from "../ui/SectionHeading";
import { testimonials } from "../../data/testimonials";

export default function Testimonials() {
  return (
    <section className="py-sectionSm md:py-section border-t border-surface-border">
      <div className="container-app">
        <Reveal>
          <SectionHeading eyebrow="Témoignages" title="Ce que disent" accent="nos clients." className="max-w-md" />
        </Reveal>

        <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-px bg-surface-border border border-surface-border">
          {testimonials.map((t, i) => (
            <Reveal key={t.id} delay={i * 80} className="bg-ink p-8 h-full flex flex-col">
              <div className="flex gap-1 mb-5">
                {Array.from({ length: t.rating }).map((_, idx) => (
                  <Star key={idx} size={13} className="fill-brand-red text-brand-red" />
                ))}
              </div>
              <p className="text-grey-300 text-[15px] leading-relaxed italic font-display flex-1">
                « {t.quote} »
              </p>
              <div className="mt-6 pt-4 border-t border-surface-border">
                <p className="font-display text-lg text-paper">{t.name}</p>
                <p className="text-caption text-grey-500 uppercase mt-0.5">{t.role}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
