// POST /api/cinetpay/webhook — notify_url appelée par CinetPay.
//
// RÈGLE D'OR : on ne fait jamais confiance au seul appel entrant (ni à un
// retour navigateur). On rappelle systématiquement l'API "check" de CinetPay
// avec le transaction_id reçu pour obtenir le statut réel côté serveur — c'est
// ce qui rend la preuve de paiement opposable, y compris face au studio.
//
// Si la transaction correspond à une réservation calendrier (metadata.manageToken
// présent), la ligne `bookings` est mise à jour ici même (statut confirmed +
// payment_status paid) — même logique que api/bookings/confirm-payment.js,
// mais déclenchée par une vérification serveur, plus par un clic client.

import { checkCinetPayTransaction, computeSplit } from "../_lib/cinetpay.js";
import { supabaseAdmin } from "../_lib/supabaseAdmin.js";
import { sendConfirmationEmail } from "../_lib/sendConfirmationEmail.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Méthode non autorisée" });
  }

  const body = req.body || {};
  const transactionId = body.cpm_trans_id || body.transaction_id;

  if (!transactionId) {
    return res.status(400).json({ error: "transaction_id manquant" });
  }

  try {
    const check = await checkCinetPayTransaction(transactionId);
    const status = check?.data?.status;

    if (status !== "ACCEPTED") {
      // Refusé, en attente, annulé : on accuse réception sans rien confirmer.
      return res.status(200).json({ ok: true, status: status || "unknown" });
    }

    let meta = {};
    try {
      meta = check?.data?.metadata ? JSON.parse(check.data.metadata) : {};
    } catch {
      meta = {};
    }

    const amount = Number(check?.data?.amount || meta.amount || 0);
    const split = computeSplit(amount);

    let bookingDate;
    let startTime;

    // Flux calendrier : la réservation existe déjà en base (statut "pending"
    // depuis api/bookings/create.js) — on la fait passer à "confirmed"/"paid".
    if (meta.manageToken) {
      const { data: booking, error: fetchError } = await supabaseAdmin
        .from("bookings")
        .select("*")
        .eq("manage_token", meta.manageToken)
        .maybeSingle();

      if (fetchError) throw fetchError;

      if (booking && booking.status !== "cancelled") {
        const { error: updateError } = await supabaseAdmin
          .from("bookings")
          .update({ status: "confirmed", payment_status: "paid", payment_reference: transactionId })
          .eq("manage_token", meta.manageToken);
        if (updateError) throw updateError;

        bookingDate = booking.booking_date;
        startTime = String(booking.start_time).slice(0, 5);
      }
    }

    try {
      await sendConfirmationEmail({
        fullName: meta.fullName,
        email: meta.email,
        phone: meta.phone,
        packName: meta.packName,
        amount: split.total,
        source: "webhook",
        bookingDate,
        startTime,
        manageToken: meta.manageToken || undefined,
        commissionSplit: split,
        transactionId,
      });
    } catch (emailErr) {
      console.error("Paiement confirmé mais email non envoyé:", emailErr.message);
    }

    return res.status(200).json({ ok: true, status: "ACCEPTED" });
  } catch (err) {
    console.error("Erreur webhook CinetPay:", err);
    // On répond 200 quand même pour éviter que CinetPay ne boucle indéfiniment
    // les relances sur une erreur de notre côté ; l'erreur est loguée pour
    // investigation côté Vercel.
    return res.status(200).json({ ok: false, error: "Erreur interne, voir logs" });
  }
}
