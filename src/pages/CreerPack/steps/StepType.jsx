import * as Icons from "lucide-react";
import clsx from "clsx";
import { CATEGORIES } from "../../../data/pricing";

export default function StepType({ state, dispatch }) {
  return (
    <div>
      <h2 className="font-display text-2xl md:text-3xl text-paper mb-2">
        Quel type de séance souhaitez-vous ?
      </h2>
      <p className="text-grey-400 text-sm mb-8">
        Choisissez la catégorie qui correspond le mieux à votre projet.
      </p>

      <div className="grid sm:grid-cols-3 gap-5">
        {CATEGORIES.map((cat) => {
          const Icon = Icons[cat.icon] || Icons.Camera;
          const isActive = state.sessionType === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => dispatch({ type: "SET_SESSION_TYPE", payload: cat.id })}
              className={clsx(
                "rounded-card border p-7 text-left transition-colors duration-300 ease-default",
                isActive
                  ? "border-brand-red bg-brand-redSoft"
                  : "border-surface-border bg-surface-card hover:border-grey-600"
              )}
            >
              <div
                className={clsx(
                  "w-12 h-12 rounded-2xl flex items-center justify-center mb-5",
                  isActive ? "bg-brand-red text-white" : "bg-surface-cardHover text-brand-red"
                )}
              >
                <Icon size={22} strokeWidth={1.75} />
              </div>
              <h3 className="font-display text-lg text-paper">{cat.label}</h3>
            </button>
          );
        })}
      </div>
    </div>
  );
}
