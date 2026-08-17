import Reveal from "../ui/Reveal";
import Badge from "../ui/Badge";
import IconBadge from "../ui/IconBadge";
import { strengths } from "../../data/services";

export default function AboutSection() {
  return (
    <section className="py-sectionSm md:py-section">
      <div className="container-app grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-start">
        <div className="lg:col-span-5">
          <Reveal>
            <Badge className="mb-5">À propos</Badge>
            <h2 className="text-h2 font-display">
              Capturer l'essence
              <span className="block italic text-brand-red">d'un instant.</span>
            </h2>
            <p className="mt-6 text-grey-300 text-[15px] leading-relaxed">
              Art Spirit est né de la passion pour l'art photographique et du désir de
              transformer chaque instant en souvenir impérissable. Spécialisés dans la
              photographie de studio, streetwear et événements, nous mettons notre expertise
              au service de votre vision.
            </p>
            <p className="mt-4 text-grey-300 text-[15px] leading-relaxed">
              Notre approche allie technique professionnelle et créativité artistique pour
              créer des images qui racontent votre histoire de manière unique et authentique.
            </p>
          </Reveal>
        </div>

        <div className="lg:col-span-7 grid sm:grid-cols-2 gap-px bg-surface-border border border-surface-border">
          {strengths.map((item, i) => (
            <Reveal key={item.id} delay={i * 70} className="bg-ink p-6 md:p-7 h-full">
              <IconBadge icon={item.icon} size="sm" className="mb-4" />
              <h3 className="font-display text-lg text-paper mb-2">{item.title}</h3>
              <p className="text-sm text-grey-400 leading-relaxed">{item.description}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
