import { motion, AnimatePresence } from "framer-motion";

/**
 * Loader plein écran affiché au premier chargement du site.
 * Le logo se dessine puis le rideau se lève — signature propre à Art Spirit,
 * pas un simple spinner générique.
 */
export default function Loader({ visible }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.5, delay: 0.1 } }}
          className="fixed inset-0 z-[100] bg-ink flex items-center justify-center"
        >
          <motion.div
            initial={{ y: 0 }}
            exit={{ y: -12, transition: { duration: 0.4 } }}
            className="flex flex-col items-center gap-4"
          >
            <div className="inline-flex items-center gap-2.5">
              <motion.svg
                viewBox="0 0 24 24"
                width={26}
                height={26}
                fill="none"
                initial="hidden"
                animate="show"
              >
                <motion.path
                  d="M4 16V20H8"
                  stroke="#141412"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.5, ease: "easeInOut" }}
                />
                <motion.path
                  d="M20 8V4H16"
                  stroke="#E2001A"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.5, ease: "easeInOut", delay: 0.15 }}
                />
              </motion.svg>
              <motion.span
                className="font-display font-semibold text-3xl text-paper leading-none"
                initial={{ opacity: 0, letterSpacing: "0.3em" }}
                animate={{ opacity: 1, letterSpacing: "0em" }}
                transition={{ duration: 0.7, delay: 0.2, ease: [0.4, 0, 0.2, 1] }}
              >
                Art S<span className="text-brand-red">◆</span>pirit
              </motion.span>
            </div>

            <motion.div
              className="h-[2px] bg-brand-red origin-left"
              initial={{ width: 0 }}
              animate={{ width: 64 }}
              transition={{ duration: 0.8, delay: 0.5, ease: [0.4, 0, 0.2, 1] }}
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
