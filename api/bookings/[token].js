// GET    /api/bookings/:token  -> consulter un rdv via son lien sécurisé
// DELETE /api/bookings/:token  -> annuler un rdv via son lien sécurisé
//
// Aucune authentification requise : la sécurité repose sur le fait que `manage_token`
// est un UUID généré côté serveur, impossible à deviner, envoyé uniquement au client
// concerné par email. Pas de compte, pas de mot de passe — cf. cahier des charges.

import { supabaseAdmin } from "../_lib/supabaseAdmin.js";

export default async function handler(req, res) {
  const { token } = req.query;

  if (!token) {
    return res.status(400).json({ error: "Token manquant." });
  }

  if (req.method === "GET") {
    const { data: booking, error } = await supabaseAdmin
      .from("bookings")
      .select("id, booking_date, start_time, end_time, service_label, service_price, full_name, status, payment_status")
      .eq("manage_token", token)
      .maybeSingle();

    if (error) {
      console.error("Erreur /api/bookings/[token] GET:", error);
      return res.status(500).json({ error: "Erreur serveur." });
    }

    if (!booking) {
      return res.status(404).json({ error: "Réservation introuvable. Le lien est peut-être invalide." });
    }

    return res.status(200).json(booking);
  }

  if (req.method === "DELETE") {
    const { data: booking, error: fetchError } = await supabaseAdmin
      .from("bookings")
      .select("id, status, booking_date, start_time")
      .eq("manage_token", token)
      .maybeSingle();

    if (fetchError) {
      console.error("Erreur /api/bookings/[token] DELETE (fetch):", fetchError);
      return res.status(500).json({ error: "Erreur serveur." });
    }

    if (!booking) {
      return res.status(404).json({ error: "Réservation introuvable." });
    }

    if (booking.status === "cancelled") {
      return res.status(200).json({ message: "Cette réservation était déjà annulée." });
    }

    const { error: updateError } = await supabaseAdmin
      .from("bookings")
      .update({ status: "cancelled" })
      .eq("manage_token", token);

    if (updateError) {
      console.error("Erreur /api/bookings/[token] DELETE (update):", updateError);
      return res.status(500).json({ error: "Erreur serveur lors de l'annulation." });
    }

    // Le créneau redevient immédiatement disponible pour d'autres clients
    // (la contrainte unique ne bloque que les lignes avec status != 'cancelled',
    // et /api/availability filtre déjà les 'cancelled' — donc rien d'autre à faire ici).

    return res.status(200).json({ message: "Réservation annulée avec succès." });
  }

  res.setHeader("Allow", "GET, DELETE");
  return res.status(405).json({ error: "Méthode non autorisée" });
}
