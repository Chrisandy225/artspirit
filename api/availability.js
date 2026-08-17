// GET /api/availability?date=2026-08-20
// Retourne les créneaux disponibles pour une date donnée.
// Ne renvoie QUE l'heure des créneaux — jamais les infos du client qui a réservé un créneau pris.

import { supabaseAdmin } from "./_lib/supabaseAdmin.js";
import { buildDaySlots, toHHMM } from "./_lib/slots.js";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Méthode non autorisée" });
  }

  const { date } = req.query;

  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return res.status(400).json({ error: "Paramètre 'date' requis, format YYYY-MM-DD." });
  }

  const requestedDate = new Date(`${date}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (requestedDate < today) {
    return res.status(200).json({ date, open: false, slots: [] });
  }

  const dayOfWeek = requestedDate.getDay(); // 0 = dimanche ... 6 = samedi

  try {
    // Fermeture exceptionnelle ce jour-là (vacances, jour férié) ?
    const { data: closedDate } = await supabaseAdmin
      .from("closed_dates")
      .select("date, reason")
      .eq("date", date)
      .maybeSingle();

    if (closedDate) {
      return res.status(200).json({ date, open: false, slots: [], reason: closedDate.reason || "Studio fermé" });
    }

    // Config horaire du jour de la semaine.
    const { data: config, error: configError } = await supabaseAdmin
      .from("availability_config")
      .select("is_open, start_time, end_time, slot_duration_minutes")
      .eq("day_of_week", dayOfWeek)
      .maybeSingle();

    if (configError) throw configError;

    if (!config || !config.is_open) {
      return res.status(200).json({ date, open: false, slots: [] });
    }

    const theoreticalSlots = buildDaySlots({
      startTime: toHHMM(config.start_time),
      endTime: toHHMM(config.end_time),
      slotDurationMinutes: config.slot_duration_minutes,
    });

    // Créneaux déjà pris ce jour-là (statut actif = pas annulé).
    const { data: existingBookings, error: bookingsError } = await supabaseAdmin
      .from("bookings")
      .select("start_time")
      .eq("booking_date", date)
      .neq("status", "cancelled");

    if (bookingsError) throw bookingsError;

    const takenTimes = new Set((existingBookings || []).map((b) => toHHMM(b.start_time)));

    const now = new Date();
    const isToday = requestedDate.toDateString() === now.toDateString();
    const nowHHMM = `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}`;

    const slots = theoreticalSlots
      .filter((slot) => !takenTimes.has(slot.start))
      .filter((slot) => !isToday || slot.start > nowHHMM) // pas de créneau déjà passé aujourd'hui
      .map((slot) => ({ start: slot.start, end: slot.end }));

    return res.status(200).json({ date, open: true, slots });
  } catch (err) {
    console.error("Erreur /api/availability:", err);
    return res.status(500).json({ error: "Erreur serveur lors du calcul des disponibilités." });
  }
}
