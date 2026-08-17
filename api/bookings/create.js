// POST /api/bookings/create
// Crée une réservation. S'appuie sur la contrainte UNIQUE (booking_date, start_time)
// en base pour empêcher tout double-booking, même en cas de deux requêtes simultanées
// sur le même créneau (race condition classique d'un calendrier de dispo).
//
// Flow prévu :
//   1. Le client choisit un créneau + remplit ses infos -> cet endpoint crée la réservation
//      en statut "pending" (ou "awaiting_payment" si le paiement Wave est requis avant confirmation).
//   2. Paiement Wave (voir api/wave/create-checkout-session.js) -> le webhook Wave
//      (api/wave/webhook.js) passera la réservation en "confirmed" + payment_status "paid".
//   3. Confirmation envoyée au client (email) avec le lien /rdv/:manage_token.
//
// Tant que l'intégration Wave API n'est pas activée (WAVE_API_KEY absente), le studio peut
// valider manuellement en admin après vérification du paiement — la réservation reste visible
// en "pending" jusque-là.

import { supabaseAdmin } from "../_lib/supabaseAdmin.js";
import { sendConfirmationEmail } from "../_lib/sendConfirmationEmail.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Méthode non autorisée" });
  }

  const {
    date,
    startTime,
    endTime,
    serviceLabel,
    servicePrice,
    fullName,
    phone,
    email,
    notes,
  } = req.body || {};

  const missing = ["date", "startTime", "endTime", "serviceLabel", "fullName", "phone", "email"].filter(
    (key) => !req.body?.[key]
  );
  if (missing.length > 0) {
    return res.status(400).json({ error: `Champs requis manquants: ${missing.join(", ")}` });
  }

  if (!/^\S+@\S+\.\S+$/.test(email)) {
    return res.status(400).json({ error: "Adresse e-mail invalide." });
  }

  try {
    // Re-vérification serveur du créneau (ne jamais faire confiance au frontend seul) :
    // on retente la même logique que /api/availability mais on laisse surtout la contrainte
    // UNIQUE en base trancher en cas de course entre deux requêtes concurrentes.
    const { data: existing } = await supabaseAdmin
      .from("bookings")
      .select("id")
      .eq("booking_date", date)
      .eq("start_time", startTime)
      .neq("status", "cancelled")
      .maybeSingle();

    if (existing) {
      return res.status(409).json({ error: "Ce créneau vient d'être réservé par quelqu'un d'autre. Merci d'en choisir un autre." });
    }

    const { data: booking, error: insertError } = await supabaseAdmin
      .from("bookings")
      .insert({
        booking_date: date,
        start_time: startTime,
        end_time: endTime,
        service_label: serviceLabel,
        service_price: servicePrice || null,
        full_name: fullName,
        phone,
        email,
        notes: notes || null,
        status: "pending",
        payment_status: "unpaid",
      })
      .select("id, manage_token, booking_date, start_time, end_time, service_label")
      .single();

    if (insertError) {
      // Violation de la contrainte unique = quelqu'un a pris le créneau entre-temps.
      if (insertError.code === "23505") {
        return res.status(409).json({ error: "Ce créneau vient d'être réservé par quelqu'un d'autre. Merci d'en choisir un autre." });
      }
      throw insertError;
    }

    // Email de confirmation best-effort : une erreur d'envoi ne doit pas faire échouer
    // la réservation elle-même, qui est déjà enregistrée en base à ce stade.
    try {
      await sendConfirmationEmail({
        fullName,
        email,
        phone,
        packName: serviceLabel,
        amount: servicePrice,
        source: "booking",
        bookingDate: date,
        startTime,
        manageToken: booking.manage_token,
      });
    } catch (emailErr) {
      console.error("Réservation créée mais email de confirmation non envoyé:", emailErr.message);
    }

    return res.status(201).json({
      id: booking.id,
      manageToken: booking.manage_token,
      date: booking.booking_date,
      startTime: booking.start_time,
      endTime: booking.end_time,
      serviceLabel: booking.service_label,
    });
  } catch (err) {
    console.error("Erreur /api/bookings/create:", err);
    return res.status(500).json({ error: "Erreur serveur lors de la création de la réservation." });
  }
}
