import { useState } from "react";
import { ArrowRight, CheckCircle2, CreditCard, Loader2, CalendarClock } from "lucide-react";
import Button from "../../../components/ui/Button";
import { createBooking, confirmBookingPayment, isUsingLocalBookingStore } from "../../../lib/bookingApi";

export default function StepContact({
  state,
  dispatch,
  category,
  selectedFormula,
  activeOptionsLabels,
  total,
  formattedTotal,
}) {
  const [errors, setErrors] = useState({});
  const [phase, setPhase] = useState("form"); // form | booking | booked | paying | done
  const [booking, setBooking] = useState(null);
  const [apiError, setApiError] = useState(null);
  const contact = state.contact;
  const slot = state.slot;

  const handleChange = (field) => (e) => {
    dispatch({ type: "SET_CONTACT_FIELD", payload: { field, value: e.target.value } });
  };

  const validate = () => {
    const next = {};
    if (!contact.fullName.trim()) next.fullName = "Nom requis";
    if (!contact.phone.trim()) next.phone = "Téléphone requis";
    if (!contact.email.trim()) next.email = "Email requis";
    if (!slot) next.slot = "Aucun créneau sélectionné — retournez à l'étape Créneau.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const packLabel = [category?.label, selectedFormula?.name].filter(Boolean).join(" — ");
  const fullPackLabel =
    activeOptionsLabels.length > 0
      ? `${packLabel} + ${activeOptionsLabels.join(", ")}`
      : packLabel;

  // Verrouille réellement le créneau en base (statut "pending") dès que le
  // client confirme ses coordonnées — même logique que /reserver, pour que le
  // pack (qui est une prestation avec date/heure comme une autre) ne puisse
  // pas être doublement réservé par un autre client entre-temps.
  const handleLockSlot = async () => {
    if (!validate()) return;
    setApiError(null);
    setPhase("booking");
    try {
      const result = await createBooking({
        date: slot.date,
        startTime: slot.start,
        endTime: slot.end,
        serviceLabel: fullPackLabel,
        servicePrice: total,
        fullName: contact.fullName,
        phone: contact.phone,
        email: contact.email,
        notes: contact.message,
      });
      setBooking(result);
      setPhase("booked");
    } catch (err) {
      setApiError(err.message);
      setPhase("form");
      if (err.message?.includes("réservé par quelqu'un d'autre")) {
        dispatch({ type: "SET_SLOT", payload: null });
        dispatch({ type: "GO_TO_STEP", payload: 4 });
      }
    }
  };

  const handlePay = async () => {
    setApiError(null);
    setPhase("paying");
    try {
      await confirmBookingPayment(booking.manageToken);
      setPhase("done");
    } catch (err) {
      setApiError(err.message);
      setPhase("booked");
    }
  };

  if (phase === "done") {
    return (
      <div className="text-center py-10">
        <CheckCircle2 size={48} className="text-brand-red mx-auto mb-4" />
        <h2 className="font-display text-2xl md:text-3xl text-paper mb-2">
          Réservation confirmée !
        </h2>
        <p className="text-grey-400 text-sm max-w-md mx-auto">
          Rendez-vous le {booking.date} à {booking.startTime} pour « {fullPackLabel} ». Votre
          paiement a été vérifié{isUsingLocalBookingStore ? " (simulé en local)" : ""}. Notre équipe
          vous recontacte très vite pour finaliser votre séance.
        </p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="font-display text-2xl md:text-3xl text-paper mb-2">Vos coordonnées</h2>
      <p className="text-grey-400 text-sm mb-8">
        Ces informations accompagnent votre créneau et sa confirmation de paiement.
      </p>

      <div className="space-y-6 max-w-xl">
        {slot ? (
          <div className="flex items-center gap-3 rounded-card border border-surface-border bg-surface-cardHover px-4 py-3">
            <CalendarClock size={18} className="text-brand-red shrink-0" />
            <p className="text-sm text-paper">
              Créneau réservé : <span className="font-semibold">{slot.date}</span> à{" "}
              <span className="font-semibold">{slot.start}</span>
            </p>
          </div>
        ) : (
          <p className="text-xs text-brand-red">
            Aucun créneau sélectionné — retournez à l'étape Créneau avant de continuer.
          </p>
        )}

        <div>
          <label className="block text-sm font-medium text-paper mb-2">
            Nom complet <span className="text-brand-red">*</span>
          </label>
          <input
            type="text"
            value={contact.fullName}
            onChange={handleChange("fullName")}
            placeholder="Votre nom"
            disabled={phase !== "form"}
            className="w-full rounded-xl bg-ink border border-surface-border px-4 py-3 text-sm text-paper placeholder:text-grey-600 focus:outline-none focus:border-brand-red transition-colors duration-300 ease-default disabled:opacity-60"
          />
          {errors.fullName && <p className="text-xs text-brand-red mt-1">{errors.fullName}</p>}
        </div>

        <div className="grid sm:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-paper mb-2">
              Email <span className="text-brand-red">*</span>
            </label>
            <input
              type="email"
              value={contact.email}
              onChange={handleChange("email")}
              placeholder="votre@email.com"
              disabled={phase !== "form"}
              className="w-full rounded-xl bg-ink border border-surface-border px-4 py-3 text-sm text-paper placeholder:text-grey-600 focus:outline-none focus:border-brand-red transition-colors duration-300 ease-default disabled:opacity-60"
            />
            {errors.email && <p className="text-xs text-brand-red mt-1">{errors.email}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-paper mb-2">
              Téléphone <span className="text-brand-red">*</span>
            </label>
            <input
              type="tel"
              value={contact.phone}
              onChange={handleChange("phone")}
              placeholder="+225 07 08 95 01 33"
              disabled={phase !== "form"}
              className="w-full rounded-xl bg-ink border border-surface-border px-4 py-3 text-sm text-paper placeholder:text-grey-600 focus:outline-none focus:border-brand-red transition-colors duration-300 ease-default disabled:opacity-60"
            />
            {errors.phone && <p className="text-xs text-brand-red mt-1">{errors.phone}</p>}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-paper mb-2">
            Message (optionnel)
          </label>
          <textarea
            rows={4}
            value={contact.message}
            onChange={handleChange("message")}
            placeholder="Précisions supplémentaires sur votre projet..."
            disabled={phase !== "form"}
            className="w-full rounded-xl bg-ink border border-surface-border px-4 py-3 text-sm text-paper placeholder:text-grey-600 focus:outline-none focus:border-brand-red transition-colors duration-300 ease-default resize-none disabled:opacity-60"
          />
        </div>

        {apiError && <p className="text-xs text-brand-red">{apiError}</p>}

        {phase === "form" && (
          <Button onClick={handleLockSlot} icon={ArrowRight} size="lg" className="w-full">
            Continuer vers le paiement
          </Button>
        )}

        {phase === "booking" && (
          <div className="flex items-center justify-center gap-2 text-grey-400 text-sm py-4">
            <Loader2 size={16} className="animate-spin" /> Verrouillage de votre créneau…
          </div>
        )}

        {(phase === "booked" || phase === "paying") && (
          <div className="rounded-card border border-brand-red bg-brand-redSoft p-6">
            <p className="text-sm text-paper mb-1">
              <span className="text-grey-400">Pack : </span>
              {fullPackLabel}
            </p>
            <p className="font-display text-2xl font-semibold text-brand-red mb-4">
              {formattedTotal}
            </p>
            <button
              type="button"
              onClick={handlePay}
              disabled={phase === "paying"}
              className="w-full flex items-center justify-center gap-2 bg-paper text-ink py-3 text-sm font-medium hover:bg-brand-red hover:text-white transition-colors duration-300 ease-default disabled:opacity-60"
            >
              {phase === "paying" ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  {isUsingLocalBookingStore ? "Confirmation du paiement (test local)…" : "Préparation du paiement..."}
                </>
              ) : (
                <>
                  <CreditCard size={16} /> Payer avec Wave
                </>
              )}
            </button>
            <p className="text-[11px] text-grey-500 text-center leading-relaxed mt-3">
              {isUsingLocalBookingStore
                ? "Mode test local : le paiement est simulé instantanément (aucun service externe appelé)."
                : "Vous serez redirigé vers une page de paiement sécurisée (Wave via CinetPay)."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
