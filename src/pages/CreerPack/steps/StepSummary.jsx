import { formatFCFA } from "../../../data/pricing";

export default function StepSummary({ category, selectedFormula, selectedOptions, basePrice, optionsTotal, total, slot }) {
  const activeOptions = selectedOptions.filter((o) => o.active);

  return (
    <div>
      <h2 className="font-display text-2xl md:text-3xl text-paper mb-2">
        Récapitulatif de votre pack
      </h2>
      <p className="text-grey-400 text-sm mb-8">
        Vérifiez votre sélection avant de passer à l'envoi de votre demande.
      </p>

      <div className="rounded-card border border-surface-border bg-surface-card p-7 space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-surface-border">
          <div>
            <p className="text-xs text-grey-500 uppercase tracking-wider">Type de séance</p>
            <p className="font-display text-lg text-paper">{category?.label}</p>
          </div>
        </div>

        <div className="flex items-center justify-between pb-4 border-b border-surface-border">
          <div>
            <p className="text-xs text-grey-500 uppercase tracking-wider">Formule de base</p>
            <p className="font-display text-lg text-paper">{selectedFormula?.name}</p>
          </div>
          <p className="text-sm text-grey-300">{formatFCFA(basePrice)}</p>
        </div>

        {slot && (
          <div className="flex items-center justify-between pb-4 border-b border-surface-border">
            <div>
              <p className="text-xs text-grey-500 uppercase tracking-wider">Créneau réservé</p>
              <p className="font-display text-lg text-paper">{slot.date} à {slot.start}</p>
            </div>
          </div>
        )}

        {activeOptions.length > 0 && (
          <div className="pb-4 border-b border-surface-border">
            <p className="text-xs text-grey-500 uppercase tracking-wider mb-3">
              Options sélectionnées
            </p>
            <div className="space-y-2">
              {activeOptions.map((opt) => (
                <div key={opt.id} className="flex items-center justify-between text-sm">
                  <span className="text-grey-300">
                    {opt.label}
                    {opt.type === "counter" ? ` x${opt.quantity}` : ""}
                  </span>
                  <span className="text-grey-300">{formatFCFA(opt.subtotal)}</span>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between text-sm mt-3 pt-3 border-t border-surface-border/50">
              <span className="text-grey-400">Sous-total options</span>
              <span className="text-grey-300">{formatFCFA(optionsTotal)}</span>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between">
          <p className="font-display text-xl text-paper">Total estimé</p>
          <p className="font-display text-3xl font-semibold text-brand-red">
            {formatFCFA(total)}
          </p>
        </div>
      </div>
    </div>
  );
}
