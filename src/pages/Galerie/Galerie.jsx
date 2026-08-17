import { useState } from "react";
import Reveal from "../../components/ui/Reveal";
import Badge from "../../components/ui/Badge";
import Tabs from "../../components/ui/Tabs";
import FinalCTA from "../../components/sections/FinalCTA";
import { gallery, GALLERY_CATEGORIES } from "../../data/gallery";

export default function Galerie() {
  const [activeCategory, setActiveCategory] = useState("all");

  const filtered =
    activeCategory === "all" ? gallery : gallery.filter((g) => g.category === activeCategory);

  return (
    <>
      <section className="py-20 md:py-28">
        <div className="container-app text-center">
          <Reveal>
            <Badge className="mb-4">PORTFOLIO</Badge>
            <h1 className="text-h1 max-w-2xl mx-auto">
              Notre
              <span className="block text-brand-red">Galerie</span>
            </h1>
            <p className="mt-4 text-grey-300 max-w-xl mx-auto">
              Un aperçu de nos réalisations, classées par type de séance.
            </p>
          </Reveal>

          <div className="mt-10">
            <Tabs
              items={GALLERY_CATEGORIES}
              activeId={activeCategory}
              onChange={setActiveCategory}
            />
          </div>
        </div>
      </section>

      <section className="container-app pb-section">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {filtered.map((item, i) => (
            <Reveal key={item.id} delay={(i % 6) * 60}>
              <div className="aspect-[3/4] rounded-card overflow-hidden border border-surface-border group">
                <img
                  src={item.src}
                  alt={item.alt}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-default"
                />
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <FinalCTA />
    </>
  );
}
