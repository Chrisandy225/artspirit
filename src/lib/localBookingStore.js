// Store de réservation 100% local (localStorage) — remplace les routes
// /api/* (Vercel functions + Supabase) pour pouvoir développer et tester tout
// le parcours de réservation SANS dépendre d'un service externe.
//
// Le "shape" des données renvoyées imite volontairement celui que renverraient
// les vraies routes API (mêmes noms de champs snake_case pour les bookings,
// même forme { date, open, slots } pour la dispo) : le jour où le vrai backend
// (api/ + Supabase) est branché, seul src/lib/bookingApi.js a besoin de changer,
// aucun composant n'a à être retouché.

const BOOKINGS_KEY = "artspirit_local_bookings";
const CLOSED_DATES_KEY = "artspirit_local_closed_dates";

// --- Config horaire par défaut du studio -----------------------------------
// day_of_week : 0 = dimanche ... 6 = samedi
export const AVAILABILITY_CONFIG = [
  { day_of_week: 0, is_open: false, start_time: null, end_time: null, slot_duration_minutes: 60 },
  { day_of_week: 1, is_open: true, start_time: "09:00", end_time: "18:00", slot_duration_minutes: 60 },
  { day_of_week: 2, is_open: true, start_time: "09:00", end_time: "18:00", slot_duration_minutes: 60 },
  { day_of_week: 3, is_open: true, start_time: "09:00", end_time: "18:00", slot_duration_minutes: 60 },
  { day_of_week: 4, is_open: true, start_time: "09:00", end_time: "18:00", slot_duration_minutes: 60 },
  { day_of_week: 5, is_open: true, start_time: "09:00", end_time: "18:00", slot_duration_minutes: 60 },
  { day_of_week: 6, is_open: true, start_time: "09:00", end_time: "15:00", slot_duration_minutes: 60 },
];

// --- Helpers créneaux (identiques à l'ancienne api/_lib/slots.js) ----------
function buildDaySlots({ startTime, endTime, slotDurationMinutes }) {
  const slots = [];
  const [startH, startM] = startTime.split(":").map(Number);
  const [endH, endM] = endTime.split(":").map(Number);

  let cursor = startH * 60 + startM;
  const end = endH * 60 + endM;

  while (cursor + slotDurationMinutes <= end) {
    const slotStart = cursor;
    const slotEnd = cursor + slotDurationMinutes;
    slots.push({ start: minutesToHHMM(slotStart), end: minutesToHHMM(slotEnd) });
    cursor += slotDurationMinutes;
  }
  return slots;
}

function minutesToHHMM(totalMinutes) {
  const h = Math.floor(totalMinutes / 60).toString().padStart(2, "0");
  const m = (totalMinutes % 60).toString().padStart(2, "0");
  return `${h}:${m}`;
}

// --- Petite persistance localStorage, robuste au SSR / storage corrompu ----
function readJSON(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Stockage indisponible (mode privé, quota...) : on continue en mémoire
    // pour la session en cours plutôt que de faire planter l'app.
  }
}

function getBookings() {
  return readJSON(BOOKINGS_KEY, []);
}

function saveBookings(bookings) {
  writeJSON(BOOKINGS_KEY, bookings);
}

function getClosedDates() {
  return readJSON(CLOSED_DATES_KEY, []); // [{ date, reason }]
}

function makeId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return `id_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

// Simule une petite latence réseau pour garder des UI de chargement crédibles,
// sans dépendre d'un vrai fetch.
function delay(ms = 220) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// --- API publique ------------------------------------------------------------

// Équivalent local de GET /api/availability?date=YYYY-MM-DD
export async function getDayAvailability(dateStr) {
  await delay();

  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    const err = new Error("Paramètre 'date' requis, format YYYY-MM-DD.");
    err.status = 400;
    throw err;
  }

  const requestedDate = new Date(`${dateStr}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (requestedDate < today) {
    return { date: dateStr, open: false, slots: [] };
  }

  const closedDate = getClosedDates().find((c) => c.date === dateStr);
  if (closedDate) {
    return { date: dateStr, open: false, slots: [], reason: closedDate.reason || "Studio fermé" };
  }

  const dayOfWeek = requestedDate.getDay();
  const config = AVAILABILITY_CONFIG.find((c) => c.day_of_week === dayOfWeek);

  if (!config || !config.is_open) {
    return { date: dateStr, open: false, slots: [] };
  }

  const theoreticalSlots = buildDaySlots({
    startTime: config.start_time,
    endTime: config.end_time,
    slotDurationMinutes: config.slot_duration_minutes,
  });

  const takenTimes = new Set(
    getBookings()
      .filter((b) => b.booking_date === dateStr && b.status !== "cancelled")
      .map((b) => b.start_time)
  );

  const now = new Date();
  const isToday = requestedDate.toDateString() === now.toDateString();
  const nowHHMM = `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}`;

  const slots = theoreticalSlots
    .filter((slot) => !takenTimes.has(slot.start))
    .filter((slot) => !isToday || slot.start > nowHHMM)
    .map((slot) => ({ start: slot.start, end: slot.end }));

  return { date: dateStr, open: true, slots };
}

// Équivalent local de GET /api/availability-month?year=&month=
export async function getMonthAvailability(year, month) {
  await delay();

  if (!year || !month || month < 1 || month > 12) {
    const err = new Error("Paramètres 'year' et 'month' (1-12) requis.");
    err.status = 400;
    throw err;
  }

  const closedSet = new Set(getClosedDates().map((c) => c.date));
  const bookings = getBookings().filter((b) => b.status !== "cancelled");

  const bookedCountByDate = new Map();
  for (const b of bookings) {
    bookedCountByDate.set(b.booking_date, (bookedCountByDate.get(b.booking_date) || 0) + 1);
  }

  const daysInMonth = new Date(year, month, 0).getDate();
  const days = {};

  for (let d = 1; d <= daysInMonth; d++) {
    const dateObj = new Date(year, month - 1, d);
    const dateStr = `${year}-${String(month).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    const dayOfWeek = dateObj.getDay();
    const config = AVAILABILITY_CONFIG.find((c) => c.day_of_week === dayOfWeek);

    if (closedSet.has(dateStr) || !config || !config.is_open) {
      days[dateStr] = { open: false, full: true };
      continue;
    }

    const theoreticalSlots = buildDaySlots({
      startTime: config.start_time,
      endTime: config.end_time,
      slotDurationMinutes: config.slot_duration_minutes,
    });
    const totalCapacity = theoreticalSlots.length;
    const booked = bookedCountByDate.get(dateStr) || 0;

    days[dateStr] = { open: true, full: booked >= totalCapacity };
  }

  return { year, month, days };
}

// Équivalent local de POST /api/bookings/create
export async function createLocalBooking(payload) {
  await delay();

  const { date, startTime, endTime, serviceLabel, servicePrice, fullName, phone, email, notes } =
    payload || {};

  const missing = ["date", "startTime", "endTime", "serviceLabel", "fullName", "phone", "email"].filter(
    (key) => !payload?.[key]
  );
  if (missing.length > 0) {
    const err = new Error(`Champs requis manquants: ${missing.join(", ")}`);
    err.status = 400;
    throw err;
  }

  if (!/^\S+@\S+\.\S+$/.test(email)) {
    const err = new Error("Adresse e-mail invalide.");
    err.status = 400;
    throw err;
  }

  const bookings = getBookings();
  const conflict = bookings.find(
    (b) => b.booking_date === date && b.start_time === startTime && b.status !== "cancelled"
  );
  if (conflict) {
    const err = new Error("Ce créneau vient d'être réservé par quelqu'un d'autre. Merci d'en choisir un autre.");
    err.status = 409;
    throw err;
  }

  const booking = {
    id: makeId(),
    manage_token: makeId(),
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
    created_at: new Date().toISOString(),
  };

  saveBookings([...bookings, booking]);

  return {
    id: booking.id,
    manageToken: booking.manage_token,
    date: booking.booking_date,
    startTime: booking.start_time,
    endTime: booking.end_time,
    serviceLabel: booking.service_label,
  };
}

// Équivalent local de GET /api/bookings/[token]
export async function getLocalBookingByToken(token) {
  await delay(120);

  const booking = getBookings().find((b) => b.manage_token === token);
  if (!booking) {
    const err = new Error("Réservation introuvable.");
    err.status = 404;
    throw err;
  }
  return booking;
}

// Équivalent local de DELETE /api/bookings/[token]
export async function cancelLocalBookingByToken(token) {
  await delay(120);

  const bookings = getBookings();
  const idx = bookings.findIndex((b) => b.manage_token === token);
  if (idx === -1) {
    const err = new Error("Réservation introuvable.");
    err.status = 404;
    throw err;
  }
  bookings[idx] = { ...bookings[idx], status: "cancelled" };
  saveBookings(bookings);
  return { ok: true };
}

// Simule le paiement (remplace le webhook CinetPay/Wave côté serveur) : passe
// la réservation en "confirmed" + payment_status "paid". Utilisé tant que
// l'intégration Wave/CinetPay réelle n'est pas branchée en local.
export async function payLocalBookingByToken(token) {
  await delay(600);

  const bookings = getBookings();
  const idx = bookings.findIndex((b) => b.manage_token === token);
  if (idx === -1) {
    const err = new Error("Réservation introuvable.");
    err.status = 404;
    throw err;
  }
  bookings[idx] = { ...bookings[idx], status: "confirmed", payment_status: "paid" };
  saveBookings(bookings);
  return bookings[idx];
}
