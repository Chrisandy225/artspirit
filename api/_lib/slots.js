// Génère la liste des créneaux théoriques d'une journée à partir de la config horaire,
// puis retire ceux déjà réservés. Logique partagée entre /api/availability et /api/bookings/create
// pour éviter que les deux endpoints divergent sur ce qu'est un "créneau valide".

export function buildDaySlots({ startTime, endTime, slotDurationMinutes }) {
  const slots = [];
  const [startH, startM] = startTime.split(":").map(Number);
  const [endH, endM] = endTime.split(":").map(Number);

  let cursor = startH * 60 + startM;
  const end = endH * 60 + endM;

  while (cursor + slotDurationMinutes <= end) {
    const slotStart = cursor;
    const slotEnd = cursor + slotDurationMinutes;
    slots.push({
      start: minutesToHHMM(slotStart),
      end: minutesToHHMM(slotEnd),
    });
    cursor += slotDurationMinutes;
  }

  return slots;
}

function minutesToHHMM(totalMinutes) {
  const h = Math.floor(totalMinutes / 60)
    .toString()
    .padStart(2, "0");
  const m = (totalMinutes % 60).toString().padStart(2, "0");
  return `${h}:${m}`;
}

// Normalise une valeur "time" Postgres (souvent "10:00:00") vers "HH:MM" pour comparaison.
export function toHHMM(pgTime) {
  return pgTime?.slice(0, 5);
}
