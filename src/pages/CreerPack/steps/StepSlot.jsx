import SlotCalendar from "../../../components/booking/SlotCalendar";

// Le pack composé est une prestation comme une autre : elle doit elle aussi
// être adossée à un créneau (date + heure) avant de pouvoir continuer — même
// logique et même composant que le parcours /reserver, pour que la
// disponibilité reste cohérente entre les deux entrées du site.
export default function StepSlot({ state, dispatch }) {
  const handleSelectSlot = (slot) => {
    dispatch({ type: "SET_SLOT", payload: slot });
  };

  return (
    <div>
      <h2 className="font-display text-2xl md:text-3xl text-paper mb-2">
        Choisissez votre créneau
      </h2>
      <p className="text-grey-400 text-sm mb-8">
        Comme pour toute prestation, une séance nécessite une date et une heure réservées.
      </p>

      <SlotCalendar onSelect={handleSelectSlot} selected={state.slot} />

      {state.slot && (
        <div className="mt-6 rounded-card border border-brand-red bg-brand-redSoft px-4 py-3 text-sm text-paper">
          Créneau retenu : <span className="font-semibold">{state.slot.date}</span> à{" "}
          <span className="font-semibold">{state.slot.start}</span>
        </div>
      )}
    </div>
  );
}
