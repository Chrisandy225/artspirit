import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Loader2, CheckCircle2, XCircle } from "lucide-react";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import { fetchBookingByToken, cancelBookingByToken } from "../../lib/bookingApi";
import { formatFCFA } from "../../data/pricing";

const STATUS_LABELS = {
  pending: "En attente de confirmation",
  awaiting_payment: "En attente de paiement",
  confirmed: "Confirmé",
  cancelled: "Annulé",
  completed: "Terminé",
  no_show: "Absence constatée",
};

export default function GererRdv() {
  const { token } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    fetchBookingByToken(token)
      .then(setBooking)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [token]);

  const handleCancel = async () => {
    if (!window.confirm("Confirmer l'annulation de ce rendez-vous ?")) return;
    setCancelling(true);
    try {
      await cancelBookingByToken(token);
      setBooking((prev) => ({ ...prev, status: "cancelled" }));
    } catch (err) {
      setError(err.message);
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="container-app py-16 md:py-24 max-w-lg mx-auto">
      {loading && (
        <div className="flex items-center justify-center gap-2 text-grey-400 py-20">
          <Loader2 size={20} className="animate-spin" />
          Chargement de votre réservation…
        </div>
      )}

      {!loading && error && (
        <Card className="text-center py-12">
          <XCircle size={40} className="text-brand-red mx-auto mb-4" />
          <p className="font-display font-semibold text-lg mb-2">Réservation introuvable</p>
          <p className="text-grey-400 text-sm">{error}</p>
        </Card>
      )}

      {!loading && !error && booking && (
        <Card>
          <p className="text-sm text-grey-400 mb-1">Votre rendez-vous</p>
          <p className="font-display font-semibold text-xl mb-6">{booking.service_label}</p>

          <dl className="space-y-3 text-sm mb-8">
            <Row label="Date" value={booking.booking_date} />
            <Row label="Heure" value={`${booking.start_time?.slice(0, 5)} — ${booking.end_time?.slice(0, 5)}`} />
            <Row label="Nom" value={booking.full_name} />
            {booking.service_price && <Row label="Montant" value={formatFCFA(booking.service_price)} />}
            <Row label="Statut" value={STATUS_LABELS[booking.status] || booking.status} />
          </dl>

          {booking.status === "cancelled" ? (
            <div className="flex items-center gap-2 text-grey-400 text-sm">
              <XCircle size={18} />
              Ce rendez-vous a été annulé.
            </div>
          ) : booking.status === "completed" ? (
            <div className="flex items-center gap-2 text-grey-400 text-sm">
              <CheckCircle2 size={18} />
              Séance déjà réalisée.
            </div>
          ) : (
            <Button variant="outline" onClick={handleCancel} disabled={cancelling}>
              {cancelling ? "Annulation…" : "Annuler ce rendez-vous"}
            </Button>
          )}
        </Card>
      )}
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between border-b border-surface-border pb-2">
      <dt className="text-grey-400">{label}</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  );
}
