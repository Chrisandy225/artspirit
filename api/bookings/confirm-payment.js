// POST /api/bookings/confirm-payment
// Appelé quand le client clique "J'ai payé, confirmer" après avoir payé sur Wave.
// Marque la réservation comme confirmée + payée, et envoie l'email récapitulatif final.
//
// ⚠️ NON UTILISÉ ACTUELLEMENT par le frontend (voir src/pages/Reserver/Reserver.jsx) :
// ce flux déclaratif est remplacé par api/cinetpay/webhook.js, qui revérifie
// réellement le paiement auprès de CinetPay avant de confirmer quoi que ce soit.
// Conservé comme filet de secours (ex: confirmation manuelle depuis l'admin plus
// tard) mais plus appelé automatiquement par le parcours client.

import { supabaseAdmin } from "../_lib/supabaseAdmin.js";
import { sendConfirmationEmail } from "../_lib/sendConfirmationEmail.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Méthode non autorisée" });
  }

  const { manageToken } = req.body || {};
  if (!manageToken) {
    return res.status(400).json({ error: "manageToken requis." });
  }

  try {
    const { data: booking, error: fetchError } = await supabaseAdmin
      .from("bookings")
      .select("*")
      .eq("manage_token", manageToken)
      .maybeSingle();

    if (fetchError) throw fetchError;
    if (!booking) {
      return res.status(404).json({ error: "Réservation introuvable." });
    }
    if (booking.status === "cancelled") {
      return res.status(409).json({ error: "Cette réservation a été annulée." });
    }

    const { error: updateError } = await supabaseAdmin
      .from("bookings")
      .update({ status: "confirmed", payment_status: "paid" })
      .eq("manage_token", manageToken);
    if (updateError) throw updateError;

    try {
      await sendConfirmationEmail({
        fullName: booking.full_name,
        email: booking.email,
        phone: booking.phone,
        packName: booking.service_label,
        amount: booking.service_price,
        source: "client-confirm",
        bookingDate: booking.booking_date,
        startTime: toHHMM(booking.start_time),
        manageToken: booking.manage_token,
      });
    } catch (emailErr) {
      console.error("Confirmation enregistrée mais email non envoyé:", emailErr.message);
    }

    return res.status(200).json({ message: "Réservation confirmée." });
  } catch (err) {
    console.error("Erreur /api/bookings/confirm-payment:", err);
    return res.status(500).json({ error: "Erreur serveur lors de la confirmation." });
  }
}

function toHHMM(pgTime) {
  return pgTime?.slice(0, 5);
}
