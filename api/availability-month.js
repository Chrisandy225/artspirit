// GET /api/availability-month?year=2026&month=8
// Retourne, pour chaque jour du mois, si le studio est ouvert et si la journée
// est déjà complète (tous les créneaux pris). Sert uniquement à griser les jours
// dans le calendrier — le détail des créneaux reste calculé par /api/availability.

import { supabaseAdmin } from "./_lib/supabaseAdmin.js";
import { buildDaySlots, toHHMM } from "./_lib/slots.js";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Méthode non autorisée" });
  }

  const year = parseInt(req.query.year, 10);
  const month = parseInt(req.query.month, 10); // 1-12

  if (!year || !month || month < 1 || month > 12) {
    return res.status(400).json({ error: "Paramètres 'year' et 'month' (1-12) requis." });
  }

  try {
    const { data: configs, error: configError } = await supabaseAdmin
      .from("availability_config")
      .select("day_of_week, is_open, start_time, end_time, slot_duration_minutes");
    if (configError) throw configError;

    const configByDay = new Map((configs || []).map((c) => [c.day_of_week, c]));

    const { data: closedDates, error: closedError } = await supabaseAdmin
      .from("closed_dates")
      .select("date");
    if (closedError) throw closedError;
    const closedSet = new Set((closedDates || []).map((c) => c.date));

    const firstDay = new Date(Date.UTC(year, month - 1, 1));
    const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();

    const monthStart = `${year}-${String(month).padStart(2, "0")}-01`;
    const monthEnd = `${year}-${String(month).padStart(2, "0")}-${String(daysInMonth).padStart(2, "0")}`;

    const { data: bookings, error: bookingsError } = await supabaseAdmin
      .from("bookings")
      .select("booking_date, start_time")
      .gte("booking_date", monthStart)
      .lte("booking_date", monthEnd)
      .neq("status", "cancelled");
    if (bookingsError) throw bookingsError;

    const bookedCountByDate = new Map();
    for (const b of bookings || []) {
      bookedCountByDate.set(b.booking_date, (bookedCountByDate.get(b.booking_date) || 0) + 1);
    }

    const days = {};
    for (let d = 1; d <= daysInMonth; d++) {
      const dateObj = new Date(Date.UTC(year, month - 1, d));
      const dateStr = `${year}-${String(month).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      const dayOfWeek = dateObj.getUTCDay();
      const config = configByDay.get(dayOfWeek);

      if (closedSet.has(dateStr) || !config || !config.is_open) {
        days[dateStr] = { open: false, full: true };
        continue;
      }

      const theoreticalSlots = buildDaySlots({
        startTime: toHHMM(config.start_time),
        endTime: toHHMM(config.end_time),
        slotDurationMinutes: config.slot_duration_minutes,
      });
      const totalCapacity = theoreticalSlots.length;
      const booked = bookedCountByDate.get(dateStr) || 0;

      days[dateStr] = { open: true, full: booked >= totalCapacity };
    }

    return res.status(200).json({ year, month, days });
  } catch (err) {
    console.error("Erreur /api/availability-month:", err);
    return res.status(500).json({ error: "Erreur serveur lors du calcul des disponibilités mensuelles." });
  }
}
