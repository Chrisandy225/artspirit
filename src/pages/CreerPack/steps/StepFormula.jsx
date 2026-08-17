import { Check } from "lucide-react";
import clsx from "clsx";
import { formatFCFA } from "../../../data/pricing";

export default function StepFormula({ state, dispatch, formulas }) {
  return (
    <div>
      <h2 className="font-display text-2xl md:text-3xl text-paper mb-2">
        Choisissez votre formule de base
      </h2>
      <p className="text-grey-400 text-sm mb-8">
        Vous pourrez ensuite ajuster avec des options à l'étape suivante.
      </p>

      <div className="grid sm:grid-cols-2 gap-5">
        {formulas.map((pack) => {
          const isActive = state.formulaId === pack.id;
          return (
            <button
              key={pack.id}
              onClick={() => dispatch({ type: "SET_FORMULA", payload: pack.id })}
              className={clsx(
                "rounded-card border p-6 text-left transition-colors duration-300 ease-default",
                isActive
                  ? "border-brand-red bg-brand-redSoft"
                  : "border-surface-border bg-surface-card hover:border-grey-600"
              )}
            >
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-display text-xl text-paper">{pack.name}</h3>
                {isActive && (
                  <span className="w-6 h-6 rounded-full bg-brand-red flex items-center justify-center shrink-0">
                    <Check size={14} className="text-paper" />
                  </span>
                )}
              </div>
              <p className="text-xs text-grey-400 mb-4">{pack.subtitle}</p>
              <p className="font-display text-2xl font-semibold text-brand-red mb-4">
                {formatFCFA(pack.price)}
              </p>
              <ul className="space-y-1.5">
                {pack.features.map((f) => (
                  <li key={f} className="text-xs text-grey-300">
                    • {f}
                  </li>
                ))}
              </ul>
            </button>
          );
        })}
      </div>
    </div>
  );
}
