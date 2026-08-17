// Wrapper autour de la logique de réservation.
//
// MODE LOCAL (par défaut, `npm run dev`) : tout passe par src/lib/localBookingStore.js
// (localStorage), sans aucun appel réseau — ça permet de tester tout le
// parcours (créneaux, packs, réservation, annulation, paiement simulé) en
// local, sans Supabase ni Vercel.
//
// MODE BACKEND RÉEL : une fois prêt à connecter les vraies routes /api/* +
// Supabase (via `vercel dev` / déploiement Vercel), il suffit de passer
// VITE_USE_LOCAL_BOOKING_STORE=false dans .env.local — ce fichier bascule
// alors sur les appels fetch("/api/...") existants. Aucun composant n'a besoin
// d'être modifié, ils passent tous par les fonctions exportées ici.

import {
  getDayAvailability,
  getMonthAvailability,
  createLocalBooking,
  getLocalBookingByToken,
  cancelLocalBookingByToken,
  payLocalBookingByToken,
} from "./localBookingStore";

const USE_LOCAL_STORE = import.meta.env.VITE_USE_LOCAL_BOOKING_STORE !== "false";

async function parseJsonResponse(res) {
  // Si le serveur de dev ne connaît pas la route /api/* (ex: `vite` seul sans
  // `vercel dev`), la requête retombe sur index.html : on obtient du HTML là
  // où du JSON est attendu, et res.json() explose avec une erreur cryptique.
  // On détecte ce cas pour donner un message clair plutôt qu'un crash muet.
  const contentType = res.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    throw new Error(
      "Réponse inattendue du serveur (pas du JSON) — l'API /api/* n'est probablement pas démarrée. Lancez `npm run dev:full` ou activez le mode local."
    );
  }
  return res.json();
}

export async function fetchAvailability(dateStr) {
  if (USE_LOCAL_STORE) return getDayAvailability(dateStr);

  const res = await fetch(`/api/availability?date=${dateStr}`);
  const data = await parseJsonResponse(res);
  if (!res.ok) throw new Error(data.error || "Erreur lors de la récupération des disponibilités.");
  return data; // { date, open, slots: [{ start, end }] }
}

export async function createBooking(payload) {
  if (USE_LOCAL_STORE) return createLocalBooking(payload);

  const res = await fetch("/api/bookings/create", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await parseJsonResponse(res);
  if (!res.ok) throw new Error(data.error || "Erreur lors de la création de la réservation.");
  return data;
}

export async function fetchBookingByToken(token) {
  if (USE_LOCAL_STORE) return getLocalBookingByToken(token);

  const res = await fetch(`/api/bookings/${token}`);
  const data = await parseJsonResponse(res);
  if (!res.ok) throw new Error(data.error || "Réservation introuvable.");
  return data;
}

// Paiement : en local, on simule la confirmation (équivalent du webhook
// Wave/CinetPay qui confirmerait normalement le paiement côté serveur).
export async function confirmBookingPayment(manageToken) {
  if (USE_LOCAL_STORE) return payLocalBookingByToken(manageToken);

  const res = await fetch("/api/bookings/confirm-payment", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ manageToken }),
  });
  const data = await parseJsonResponse(res);
  if (!res.ok) throw new Error(data.error || "Erreur lors de la confirmation du paiement.");
  return data;
}

export async function fetchMonthAvailability(year, month) {
  if (USE_LOCAL_STORE) return getMonthAvailability(year, month);

  const res = await fetch(`/api/availability-month?year=${year}&month=${month}`);
  const data = await parseJsonResponse(res);
  if (!res.ok) throw new Error(data.error || "Erreur lors de la récupération des disponibilités du mois.");
  return data; // { year, month, days: { 'YYYY-MM-DD': { open, full } } }
}

export async function cancelBookingByToken(token) {
  if (USE_LOCAL_STORE) return cancelLocalBookingByToken(token);

  const res = await fetch(`/api/bookings/${token}`, { method: "DELETE" });
  const data = await parseJsonResponse(res);
  if (!res.ok) throw new Error(data.error || "Erreur lors de l'annulation.");
  return data;
}

export const isUsingLocalBookingStore = USE_LOCAL_STORE;
