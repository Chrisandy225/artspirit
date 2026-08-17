import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { CheckCircle2, CreditCard, Loader2 } from "lucide-react";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import SectionHeading from "../../components/ui/SectionHeading";
import SlotCalendar from "../../components/booking/SlotCalendar";
import { CATEGORIES, PACKS, formatFCFA } from "../../data/pricing";
import { createBooking, fetchBookingByToken, confirmBookingPayment, isUsingLocalBookingStore } from "../../lib/bookingApi";

const ALL_SERVICES = Object.entries(PACKS).flatMap(([categoryId, packs]) =>
  packs.map((pack) => ({
    value: `${categoryId}:${pack.id}`,
    label: `${pack.name} — ${CATEGORIES.find((c) => c.id === categoryId)?.label || ""}`,
    price: pack.price,
    name: pack.name,
  }))
);

// Parcours en 5 écrans, paiement toujours en dernier :
// Prestation (+ tarif affiché) → Date & heure → Coordonnées → Récapitulatif + Paiement → Confirmation
const STEPS = { SERVICE: 1, SLOT: 2, INFOS: 3, RECAP: 4, DONE: 5 };

export default function Reserver() {
  const [searchParams] = useSearchParams();

  const [step, setStep] = useState(STEPS.SERVICE);
  const [service, setService] = useState(null);
  const [slot, setSlot] = useState(null);
  const [form, setForm] = useState({ fullName: "", phone: "", email: "", notes: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [booking, setBooking] = useState(null); // réservation créée (statut pending), avant paiement
  const [payStatus, setPayStatus] = useState("idle"); // idle | redirecting | error
  const [returnedBooking, setReturnedBooking] = useState(null); // reconstruit après retour CinetPay

  // Retour depuis CinetPay après paiement (return_url) : tout l'état local du
  // stepper (service/slot/form choisis) a été perdu au moment de la
  // redirection navigateur. On récupère la réservation par son token pour
  // afficher un écran de confirmation fidèle, plutôt que de compter sur l'état
  // React qui n'existe plus.
  useEffect(() => {
    const token = searchParams.get("token");
    if (searchParams.get("paiement") !== "retour" || !token) return;

    fetchBookingByToken(token)
      .then((data) => {
        setReturnedBooking(data);
        setStep(STEPS.DONE);
      })
      .catch((err) => setError(err.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Si on arrive depuis "Réserver" sur une carte de prestation (Tarifs, Home),
  // la prestation est déjà choisie : on saute directement à l'étape date/heure.
  useEffect(() => {
    const preselected = searchParams.get("service");
    if (preselected) {
      const svc = ALL_SERVICES.find((s) => s.value === preselected);
      if (svc) {
        setService(svc);
        setStep(STEPS.SLOT);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelectService = (value) => {
    const svc = ALL_SERVICES.find((s) => s.value === value);
    setService(svc);
    setStep(STEPS.SLOT);
  };

  const handleSelectSlot = (selectedSlot) => {
    setSlot(selectedSlot);
    setStep(STEPS.INFOS);
  };

  // Étape "Coordonnées" -> passe au récapitulatif SANS encore créer la réservation.
  const handleSubmitInfos = (e) => {
    e.preventDefault();
    setStep(STEPS.RECAP);
  };

  // À l'entrée du récapitulatif, on verrouille réellement le créneau en base
  // (statut "pending", non payé) — ça évite qu'un autre client le prenne pendant
  // que celui-ci relit son récap et paie. Le paiement reste l'étape suivante.
  useEffect(() => {
    if (step !== STEPS.RECAP || booking) return;

    let cancelled = false;
    setSubmitting(true);
    setError(null);

    createBooking({
      date: slot.date,
      startTime: slot.start,
      endTime: slot.end,
      serviceLabel: service.name,
      servicePrice: service.price,
      fullName: form.fullName,
      phone: form.phone,
      email: form.email,
      notes: form.notes,
    })
      .then((result) => {
        if (!cancelled) setBooking(result);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message);
        if (err.message.includes("réservé par quelqu'un d'autre")) {
          setSlot(null);
          setStep(STEPS.SLOT);
        }
      })
      .finally(() => {
        if (!cancelled) setSubmitting(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  const handlePayWithCinetPay = async () => {
    setPayStatus("redirecting");
    setError(null);

    // Mode local (par défaut) : pas de vraie passerelle Wave/CinetPay dispo en
    // dev — on simule la confirmation de paiement directement via le store
    // local (équivalent du webhook serveur) pour pouvoir tester tout le
    // parcours de bout en bout sans service externe.
    if (isUsingLocalBookingStore) {
      try {
        await confirmBookingPayment(booking.manageToken);
        setPayStatus("idle");
        setStep(STEPS.DONE);
      } catch (err) {
        setError(err.message);
        setPayStatus("error");
      }
      return;
    }

    try {
      const res = await fetch("/api/cinetpay/init-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          manageToken: booking.manageToken,
          packName: service.name,
          amount: service.price,
          fullName: form.fullName,
          email: form.email,
          phone: form.phone,
          returnPath: `/reserver?paiement=retour&token=${booking.manageToken}`,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.paymentUrl) throw new Error(data.error || "init failed");
      window.location.href = data.paymentUrl;
    } catch (err) {
      setError(err.message);
      setPayStatus("error");
    }
  };

  return (
    <div className="container-app py-16 md:py-24">
      <SectionHeading
        eyebrow="Réservation"
        title="Réservez votre séance"
        description="Choisissez une prestation, un créneau, et c'est réservé — sans créer de compte."
      />

      {/* Fil d'ariane */}
      <div className="flex items-center gap-2 mb-10 text-sm flex-wrap">
        {[
          { n: STEPS.SERVICE, label: "Prestation" },
          { n: STEPS.SLOT, label: "Date & heure" },
          { n: STEPS.INFOS, label: "Coordonnées" },
          { n: STEPS.RECAP, label: "Paiement" },
        ].map((s, i, arr) => (
          <span key={s.n} className="flex items-center gap-2">
            <span
              className={
                step >= s.n
                  ? "w-6 h-6 rounded-full bg-brand-red text-white flex items-center justify-center text-xs font-semibold"
                  : "w-6 h-6 rounded-full border border-surface-border text-grey-400 flex items-center justify-center text-xs font-semibold"
              }
            >
              {i + 1}
            </span>
            <span className={step >= s.n ? "text-paper font-medium" : "text-grey-400"}>{s.label}</span>
            {i < arr.length - 1 && <span className="w-6 h-px bg-surface-border mx-1" />}
          </span>
        ))}
      </div>

      {step === STEPS.SERVICE && (
        <Card>
          <p className="font-display text-lg mb-4">Quelle prestation souhaitez-vous ?</p>
          <div className="grid sm:grid-cols-2 gap-3">
            {ALL_SERVICES.map((svc) => (
              <button
                key={svc.value}
                type="button"
                onClick={() => handleSelectService(svc.value)}
                className="text-left p-4 border border-surface-border hover:border-brand-red transition-colors duration-200"
              >
                <p className="font-medium">{svc.name}</p>
                <p className="text-sm text-grey-400 mt-0.5">{formatFCFA(svc.price)}</p>
              </button>
            ))}
          </div>
        </Card>
      )}

      {step === STEPS.SLOT && service && (
        <Card>
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-sm text-grey-400">Prestation choisie</p>
              <p className="font-display text-lg">{service.name} — {formatFCFA(service.price)}</p>
            </div>
            <button
              type="button"
              onClick={() => setStep(STEPS.SERVICE)}
              className="text-sm text-brand-red hover:underline shrink-0"
            >
              Changer
            </button>
          </div>
          <SlotCalendar onSelect={handleSelectSlot} selected={slot} />
        </Card>
      )}

      {step === STEPS.INFOS && service && slot && (
        <Card>
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-sm text-grey-400">Créneau choisi</p>
              <p className="font-display text-lg">
                {slot.date} à {slot.start} — {service.name}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setStep(STEPS.SLOT)}
              className="text-sm text-brand-red hover:underline shrink-0"
            >
              Changer
            </button>
          </div>

          <form onSubmit={handleSubmitInfos} className="space-y-4 max-w-md">
            <Field label="Nom complet" required>
              <input
                type="text"
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="input-field"
              />
            </Field>
            <Field label="Téléphone" required>
              <input
                type="tel"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+225 XX XX XX XX XX"
                className="input-field"
              />
            </Field>
            <Field label="Email" required>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="input-field"
              />
            </Field>
            <Field label="Notes (optionnel)">
              <textarea
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                rows={3}
                className="input-field"
              />
            </Field>

            <Button type="submit" className="w-full justify-center">
              Voir le récapitulatif
            </Button>
          </form>
        </Card>
      )}

      {step === STEPS.RECAP && service && slot && (
        <Card>
          <p className="font-display text-lg mb-6">Récapitulatif de votre réservation</p>

          {submitting && !booking && (
            <div className="flex items-center gap-2 text-grey-400 text-sm py-8 justify-center">
              <Loader2 size={16} className="animate-spin" />
              Verrouillage de votre créneau…
            </div>
          )}

          {error && (
            <p className="text-sm text-brand-red mb-4">{error}</p>
          )}

          {booking && (
            <>
              <dl className="space-y-3 text-sm mb-8 max-w-md">
                <Row label="Prestation" value={service.name} />
                <Row label="Date" value={slot.date} />
                <Row label="Heure" value={slot.start} />
                <Row label="Nom" value={form.fullName} />
                <Row label="Téléphone" value={form.phone} />
                <Row label="Email" value={form.email} />
                <Row label="Montant" value={formatFCFA(service.price)} />
              </dl>

              <div className="max-w-md space-y-3">
                <button
                  type="button"
                  onClick={handlePayWithCinetPay}
                  disabled={payStatus === "redirecting"}
                  className="w-full flex items-center justify-center gap-2 bg-paper text-ink py-3 text-sm font-medium hover:bg-brand-red hover:text-white transition-colors duration-300 ease-default disabled:opacity-60"
                >
                  {payStatus === "redirecting" ? (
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

                <p className="text-[11px] text-grey-500 text-center leading-relaxed">
                  {isUsingLocalBookingStore
                    ? "Mode test local : le paiement est simulé instantanément (aucun service externe appelé) pour vous permettre de tester tout le parcours."
                    : "Vous serez redirigé vers une page de paiement sécurisée (Wave via CinetPay), puis automatiquement ramené ici une fois le paiement vérifié — pas besoin de confirmer vous-même."}
                </p>
              </div>
            </>
          )}
        </Card>
      )}

      {step === STEPS.DONE && (returnedBooking || booking) && (
        <Card className="text-center py-12">
          <CheckCircle2 size={44} className="text-brand-red mx-auto mb-4" />
          <p className="font-display text-xl mb-2">Réservation confirmée !</p>
          <p className="text-grey-400 mb-6 max-w-sm mx-auto">
            {returnedBooking ? (
              <>
                Rendez-vous le {returnedBooking.booking_date} à{" "}
                {String(returnedBooking.start_time).slice(0, 5)} pour «{" "}
                {returnedBooking.service_label} ». Votre paiement Wave a été vérifié
                automatiquement.
              </>
            ) : (
              <>
                Rendez-vous le {slot.date} à {slot.start} pour « {service.name} ». Un
                récapitulatif vient de vous être envoyé par email, avec un lien pour
                gérer votre rendez-vous.
              </>
            )}
          </p>
          <Button to="/" variant="outline">Retour à l'accueil</Button>
        </Card>
      )}
    </div>
  );
}

function Field({ label, required, children }) {
  return (
    <label className="block">
      <span className="block text-sm font-medium mb-1.5">
        {label} {required && <span className="text-brand-red">*</span>}
      </span>
      {children}
    </label>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between border-b border-surface-border pb-2">
      <dt className="text-grey-400">{label}</dt>
      <dd className="font-medium text-right">{value}</dd>
    </div>
  );
}
