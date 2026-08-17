import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useState } from "react";
import clsx from "clsx";
import { usePackBuilder } from "../../hooks/usePackBuilder";
import Badge from "../../components/ui/Badge";
import StepType from "./steps/StepType";
import StepFormula from "./steps/StepFormula";
import StepOptions from "./steps/StepOptions";
import StepSlot from "./steps/StepSlot";
import StepSummary from "./steps/StepSummary";
import StepContact from "./steps/StepContact";
import { TOTAL_STEPS } from "../../hooks/usePackBuilder";

const STEP_LABELS = ["Type", "Formule", "Options", "Créneau", "Récap", "Contact"];

export default function CreerPack() {
  const builder = usePackBuilder();
  const { state, dispatch, category, formulas, selectedFormula, selectedOptions, activeOptionsLabels, basePrice, optionsTotal, total, formattedTotal, canGoNext } = builder;
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);

  const stepComponents = {
    1: <StepType state={state} dispatch={dispatch} />,
    2: <StepFormula state={state} dispatch={dispatch} formulas={formulas} />,
    3: <StepOptions state={state} dispatch={dispatch} selectedOptions={selectedOptions} />,
    4: <StepSlot state={state} dispatch={dispatch} />,
    5: (
      <StepSummary
        category={category}
        selectedFormula={selectedFormula}
        selectedOptions={selectedOptions}
        basePrice={basePrice}
        optionsTotal={optionsTotal}
        total={total}
        slot={state.slot}
      />
    ),
    6: (
      <StepContact
        state={state}
        dispatch={dispatch}
        category={category}
        selectedFormula={selectedFormula}
        activeOptionsLabels={activeOptionsLabels}
        total={total}
        formattedTotal={formattedTotal}
      />
    ),
  };

  const SummaryPanel = (
    <div className="rounded-card border border-surface-border bg-surface-card p-6 sticky top-28">
      <p className="text-xs text-grey-500 uppercase tracking-wider mb-4">Votre estimation</p>
      {category && (
        <div className="text-sm text-grey-300 mb-2">
          <span className="text-grey-500">Séance : </span>
          {category.label}
        </div>
      )}
      {selectedFormula && (
        <div className="text-sm text-grey-300 mb-2">
          <span className="text-grey-500">Formule : </span>
          {selectedFormula.name}
        </div>
      )}
      {activeOptionsLabels.length > 0 && (
        <div className="text-sm text-grey-300 mb-4">
          <span className="text-grey-500 block mb-1">Options :</span>
          <ul className="space-y-0.5">
            {activeOptionsLabels.map((label) => (
              <li key={label} className="text-xs">
                • {label}
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="pt-4 border-t border-surface-border flex items-center justify-between">
        <span className="text-sm text-grey-400">Total</span>
        <span className="font-display text-2xl font-semibold text-brand-red">
          {formattedTotal}
        </span>
      </div>
    </div>
  );

  return (
    <section className="py-16 md:py-20">
      <div className="container-app">
        <div className="text-center mb-10">
          <Badge className="mb-4">CRÉER MON PACK</Badge>
          <h1 className="text-h1 max-w-2xl mx-auto">
            Composez votre
            <span className="block text-brand-red">séance sur mesure</span>
          </h1>
        </div>

        {/* Barre de progression */}
        <div className="max-w-2xl mx-auto mb-12">
          <div className="flex items-center justify-between mb-2">
            {STEP_LABELS.map((label, i) => {
              const stepNum = i + 1;
              const isActive = state.step === stepNum;
              const isDone = state.step > stepNum;
              return (
                <div key={label} className="flex-1 flex flex-col items-center">
                  <div
                    className={clsx(
                      "w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold mb-1.5 transition-colors duration-300 ease-default",
                      isActive
                        ? "bg-brand-red text-white"
                        : isDone
                        ? "bg-brand-redSoft text-brand-red"
                        : "bg-surface-card text-grey-600 border border-surface-border"
                    )}
                  >
                    {stepNum}
                  </div>
                  <span
                    className={clsx(
                      "text-[11px] hidden sm:block",
                      isActive ? "text-paper" : "text-grey-600"
                    )}
                  >
                    {label}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="h-1 bg-surface-card rounded-pill overflow-hidden">
            <div
              className="h-full bg-brand-red transition-all duration-500 ease-default"
              style={{ width: `${(state.step / TOTAL_STEPS) * 100}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8">
          <div className="rounded-card border border-surface-border bg-surface-card p-7 md:p-10">
            {stepComponents[state.step]}

            {state.step < TOTAL_STEPS && (
              <div className="mt-10 flex items-center justify-between">
                <button
                  onClick={() => dispatch({ type: "PREV_STEP" })}
                  disabled={state.step === 1}
                  className={clsx(
                    "inline-flex items-center gap-1 text-sm font-medium transition-colors duration-300 ease-default",
                    state.step === 1
                      ? "text-grey-700 cursor-not-allowed"
                      : "text-grey-300 hover:text-paper"
                  )}
                >
                  <ChevronLeft size={18} /> Retour
                </button>
                <button
                  onClick={() => dispatch({ type: "NEXT_STEP" })}
                  disabled={!canGoNext}
                  className={clsx(
                    "inline-flex items-center gap-1 rounded-pill px-6 py-3 text-sm font-semibold transition-colors duration-300 ease-default",
                    canGoNext
                      ? "bg-brand-red text-white hover:bg-brand-redHover"
                      : "bg-surface-cardHover text-grey-600 cursor-not-allowed"
                  )}
                >
                  Continuer <ChevronRight size={18} />
                </button>
              </div>
            )}
          </div>

          {/* Sidebar récap — desktop */}
          <div className="hidden lg:block">{SummaryPanel}</div>
        </div>
      </div>

      {/* Bouton flottant récap — mobile */}
      <div className="lg:hidden fixed bottom-5 inset-x-5 z-30">
        <button
          onClick={() => setMobileSummaryOpen(true)}
          className="w-full rounded-pill bg-brand-red text-white py-4 font-semibold flex items-center justify-between px-6 shadow-glow"
        >
          <span>Voir mon estimation</span>
          <span className="font-display text-lg">{formattedTotal}</span>
        </button>
      </div>

      {mobileSummaryOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-ink/95 backdrop-blur-sm flex items-end">
          <div className="w-full bg-surface-card rounded-t-3xl p-6 pb-10 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <p className="font-display text-lg text-paper">Votre estimation</p>
              <button onClick={() => setMobileSummaryOpen(false)} className="p-1 text-grey-400">
                <X size={22} />
              </button>
            </div>
            {SummaryPanel}
          </div>
        </div>
      )}
    </section>
  );
}
