import { motion } from "framer-motion";
import Reveal from "../../components/ui/Reveal";
import Badge from "../../components/ui/Badge";
import IconBadge from "../../components/ui/IconBadge";
import StatItem from "../../components/ui/StatItem";
import FinalCTA from "../../components/sections/FinalCTA";
import { strengths, stats } from "../../data/services";

const studioPhotos = [
  "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=800&q=80",
  "https://images.unsplash.com/photo-1533090161767-e6ffed986c88?w=800&q=80",
  "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800&q=80",
];

export default function Studio() {
  return (
    <>
      <section className="py-20 md:py-28">
        <div className="container-app">
          <Reveal>
            <Badge className="mb-4">LE STUDIO</Badge>
            <h1 className="text-h1 max-w-3xl">
              Un espace pensé pour révéler
              <span className="block text-brand-red">votre meilleure image</span>
            </h1>
            <p className="mt-6 text-grey-300 max-w-2xl leading-relaxed">
              Basé à Abidjan, Art Spirit met à votre disposition un studio équipé, une équipe
              expérimentée et un vrai sens du détail. Que vous veniez pour un portrait, un
              lookbook ou un événement, l'objectif reste le même : des images qui vous
              ressemblent.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="container-app pb-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {studioPhotos.map((src, i) => (
            <Reveal key={src} delay={i * 100} variant={i === 1 ? "scale-in" : "fade-up"}>
              <motion.div
                className="aspect-[4/5] rounded-card overflow-hidden border border-surface-border"
                animate={{ y: [0, i % 2 === 0 ? -8 : 8, 0] }}
                transition={{
                  duration: 5 + i,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                <img src={src} alt="Studio Art Spirit" className="w-full h-full object-cover" />
              </motion.div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="py-sectionSm bg-surface-card/40 border-y border-surface-border">
        <div className="container-app grid grid-cols-3 gap-6">
          {stats.map((s) => (
            <StatItem key={s.id} value={s.value} label={s.label} />
          ))}
        </div>
      </section>

      <section className="py-sectionSm md:py-section">
        <div className="container-app">
          <Reveal>
            <h2 className="text-h2 text-center max-w-2xl mx-auto">
              Pourquoi choisir
              <span className="block text-brand-red">Art Spirit</span>
            </h2>
          </Reveal>
          <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {strengths.map((item, i) => (
              <Reveal key={item.id} delay={i * 80}>
                <div className="rounded-card border border-surface-border bg-surface-card p-6 h-full">
                  <IconBadge icon={item.icon} size="sm" className="mb-4" />
                  <h3 className="font-display text-lg text-paper mb-2">{item.title}</h3>
                  <p className="text-sm text-grey-400 leading-relaxed">{item.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <FinalCTA />
    </>
  );
}
