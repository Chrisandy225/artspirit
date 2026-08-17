import { ArrowUpRight } from "lucide-react";
import { motion } from "framer-motion";
import Reveal from "../ui/Reveal";
import SectionHeading from "../ui/SectionHeading";
import Button from "../ui/Button";
import { gallery } from "../../data/gallery";

export default function GalleryPreview() {
  const preview = gallery.slice(0, 6);

  return (
    <section className="py-sectionSm md:py-section border-t border-surface-border">
      <div className="container-app">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <Reveal>
            <SectionHeading
              eyebrow="Portfolio"
              title="Nos dernières"
              accent="réalisations."
              className="max-w-md"
            />
          </Reveal>
          <Reveal delay={100}>
            <Button to="/galerie" variant="ghost" icon={ArrowUpRight} className="!px-0 shrink-0">
              Voir toute la galerie
            </Button>
          </Reveal>
        </div>

        <div className="mt-12 grid grid-cols-2 md:grid-cols-3 gap-3">
          {preview.map((item, i) => (
            <Reveal key={item.id} delay={(i % 3) * 70}>
              <div className="group aspect-[3/4] overflow-hidden border border-surface-border">
                <motion.img
                  src={item.src}
                  alt={item.alt}
                  loading="lazy"
                  className="w-full h-full object-cover"
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.7, ease: [0.4, 0, 0.2, 1] }}
                  whileHover={{ scale: 1.04 }}
                  style={{ transition: "transform 0.5s cubic-bezier(0.4,0,0.2,1)" }}
                />
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
