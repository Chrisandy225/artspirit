import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import Button from "../ui/Button";

/**
 * Hero éditorial — pas de titre géant centré sur 3 lignes ni de photo en fond
 * avec overlay sombre. Composition asymétrique façon double-page de magazine :
 * un bloc texte étroit à gauche, la photographie qui domine à droite et déborde
 * jusqu'au bord de l'écran. Sur mobile, la photo passe en premier (plus grande
 * respiration visuelle) et le texte suit — pas juste le desktop réduit.
 */
export default function Hero({
  caption = "Art Spirit — Studio photo, Abidjan",
  titleLines = ["On raconte", "des histoires"],
  titleAccent = "en lumière.",
  description,
  image,
  imageCaption = "Séance studio — Abidjan",
}) {
  return (
    <section className="relative border-b border-surface-border">
      <div className="grid lg:grid-cols-12 lg:min-h-[86vh]">
        {/* Bloc texte */}
        <div className="lg:col-span-5 flex flex-col justify-center px-6 md:px-10 lg:pl-10 lg:pr-8 pt-28 pb-10 lg:pt-0 lg:pb-0 order-2 lg:order-1">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
            className="flex items-center gap-3 mb-6"
          >
            <span className="w-8 h-px bg-brand-red" />
            <span className="text-caption text-grey-400 uppercase">{caption}</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.4, 0, 0.2, 1] }}
            className="font-display text-hero text-paper max-w-md"
          >
            {titleLines.map((line, i) => (
              <span key={i} className="block">
                {line}
              </span>
            ))}
            <span className="block italic text-brand-red">{titleAccent}</span>
          </motion.h1>

          {description && (
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.22, ease: [0.4, 0, 0.2, 1] }}
              className="mt-6 text-grey-300 text-[15px] leading-relaxed max-w-sm"
            >
              {description}
            </motion.p>
          )}

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.32, ease: [0.4, 0, 0.2, 1] }}
            className="mt-9 flex items-center gap-6"
          >
            <Button to="/reserver" size="md">
              Réserver une séance
            </Button>
            <Button to="/galerie" variant="ghost" size="md" icon={ArrowUpRight} className="!px-0">
              Voir le portfolio
            </Button>
          </motion.div>
        </div>

        {/* Photographie — déborde jusqu'au bord, domine la composition */}
        <div className="lg:col-span-7 relative h-[52vh] sm:h-[60vh] lg:h-auto order-1 lg:order-2 overflow-hidden">
          {image && (
            <motion.img
              src={image}
              alt={imageCaption}
              initial={{ opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.1, ease: [0.4, 0, 0.2, 1] }}
              className="w-full h-full object-cover"
              loading="eager"
            />
          )}

          {/* Crochets de cadrage — écho discret du logo, un seul endroit où l'on prend ce risque visuel */}
          <span className="hidden lg:block absolute top-6 right-6 w-6 h-6 border-t border-r border-white/70" aria-hidden="true" />
          <span className="hidden lg:block absolute bottom-6 left-6 w-6 h-6 border-b border-l border-white/70" aria-hidden="true" />

          {imageCaption && (
            <span className="absolute bottom-4 right-4 lg:bottom-6 lg:right-8 text-caption text-white/80 uppercase tracking-widest">
              {imageCaption}
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
