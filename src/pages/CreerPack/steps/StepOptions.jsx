import { Minus, Plus } from "lucide-react";
import clsx from "clsx";
import { formatFCFA } from "../../../data/pricing";

export default function StepOptions({ dispatch, selectedOptions }) {
  return (
    <div>
      <h2 className="font-display text-2xl md:text-3xl text-paper mb-2">
        Personnalisez votre pack
      </h2>
      <p className="text-grey-400 text-sm mb-8">
        Ajoutez les options dont vous avez besoin. Le total se met à jour en temps réel.
      </p>

      <div className="space-y-4">
        {selectedOptions.map((opt) => (
          <div
            key={opt.id}
            className={clsx(
              "rounded-card border p-5 flex items-center justify-between gap-4 transition-colors duration-300 ease-default",
              opt.active
                ? "border-brand-red bg-brand-redSoft"
                : "border-surface-border bg-surface-card"
            )}
          >
            <div>
              <p className="text-sm font-medium text-paper">{opt.label}</p>
              <p className="text-xs text-grey-400 mt-0.5">
                {formatFCFA(opt.price)} {opt.unit ? opt.unit : ""}
              </p>
            </div>

            {opt.type === "toggle" ? (
              <button
                onClick={() =>
                  dispatch({
                    type: "SET_TOGGLE",
                    payload: { id: opt.id, value: !opt.active },
                  })
                }
                className={clsx(
                  "shrink-0 w-14 h-8 rounded-pill flex items-center px-1 transition-colors duration-300 ease-default",
                  opt.active ? "bg-brand-red justify-end" : "bg-surface-cardHover justify-start"
                )}
                aria-pressed={opt.active}
              >
                <span className="w-6 h-6 rounded-full bg-paper" />
              </button>
            ) : (
              <div className="shrink-0 flex items-center gap-3">
                <button
                  onClick={() =>
                    dispatch({
                      type: "SET_COUNTER",
                      payload: { id: opt.id, value: opt.quantity - 1 },
                    })
                  }
                  className="w-8 h-8 rounded-full bg-surface-cardHover flex items-center justify-center text-paper hover:bg-brand-red hover:text-white transition-colors duration-300 ease-default"
                  aria-label="Diminuer"
                >
                  <Minus size={14} />
                </button>
                <span className="w-6 text-center text-sm text-paper">{opt.quantity}</span>
                <button
                  onClick={() =>
                    dispatch({
                      type: "SET_COUNTER",
                      payload: { id: opt.id, value: opt.quantity + 1 },
                    })
                  }
                  className="w-8 h-8 rounded-full bg-surface-cardHover flex items-center justify-center text-paper hover:bg-brand-red hover:text-white transition-colors duration-300 ease-default"
                  aria-label="Augmenter"
                >
                  <Plus size={14} />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
