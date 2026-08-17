// Logique d'envoi d'email partagée entre :
// - /api/send-confirmation.js (confirmation manuelle, filet de sécurité)
// - /api/cinetpay/webhook.js (confirmation automatique, paiement vérifié CinetPay)
// - /api/bookings/create.js (nouvelle réservation via le calendrier, pas encore payée)
//
// Envoie deux emails distincts quand un booking est fourni :
//   1. Notification à l'owner (NOTIFY_EMAIL) — toujours. Si `commissionSplit` est
//      fourni (paiement vérifié), inclut la répartition studio / commission.
//   2. Confirmation au client (à `email`), avec son lien de gestion — uniquement
//      si bookingDate/startTime/manageToken sont fournis (flux de réservation).

export async function sendConfirmationEmail({
  fullName,
  email,
  phone,
  packName,
  amount,
  notes,
  source,
  bookingDate,
  startTime,
  manageToken,
  commissionSplit,
  transactionId,
}) {
  const RESEND_API_KEY = process.env.RESEND_API_KEY;
  const NOTIFY_EMAIL = process.env.NOTIFY_EMAIL;
  const FROM_EMAIL = process.env.FROM_EMAIL || "onboarding@resend.dev";
  const SITE_URL = process.env.SITE_URL || "https://artspirit.vercel.app";

  if (!RESEND_API_KEY || !NOTIFY_EMAIL) {
    throw new Error(
      "Configuration email manquante (RESEND_API_KEY / NOTIFY_EMAIL non définies)."
    );
  }

  const isBookingFlow = Boolean(bookingDate && startTime && manageToken);

  const ownerSubject =
    source === "booking"
      ? `📅 Nouvelle réservation — ${packName}`
      : `💳 Paiement confirmé — ${packName}`;

  const splitHtml = commissionSplit
    ? `
      <table style="width:100%; border-collapse: collapse; margin-top: 16px; background:#f7f7f7; border-radius:8px;">
        <tr><td style="padding:10px 12px; color:#555;">Montant total payé</td><td style="padding:10px 12px; font-weight:700;">${commissionSplit.total.toLocaleString("fr-FR")} F CFA</td></tr>
        <tr><td style="padding:10px 12px; color:#555;">Part studio (${Math.round((1 - commissionSplit.rate) * 100)}%)</td><td style="padding:10px 12px; font-weight:700; color:#1a7f37;">${commissionSplit.studioShare.toLocaleString("fr-FR")} F CFA</td></tr>
        <tr><td style="padding:10px 12px; color:#555;">Commission plateforme (${Math.round(commissionSplit.rate * 100)}%, frais CinetPay inclus)</td><td style="padding:10px 12px; font-weight:700; color:#E2001A;">${commissionSplit.platformShare.toLocaleString("fr-FR")} F CFA</td></tr>
      </table>
      <p style="font-size:12px;color:#8C8C88; margin-top:8px;">À reverser au studio : ${commissionSplit.studioShare.toLocaleString("fr-FR")} F CFA. Référence transaction : ${escapeHtml(transactionId || "")}</p>
    `
    : "";

  const ownerHtml = `
    <div style="font-family: sans-serif; line-height: 1.6; color: #141412;">
      <h2 style="color:#E2001A;">${
        source === "booking"
          ? "Nouvelle réservation (en attente de paiement)"
          : `Paiement confirmé ${source === "webhook" ? "automatiquement (vérifié par CinetPay)" : "(confirmation manuelle client)"}`
      }</h2>
      <p><strong>Client :</strong> ${escapeHtml(fullName || "Non renseigné")}</p>
      ${email ? `<p><strong>Email :</strong> ${escapeHtml(email)}</p>` : ""}
      ${phone ? `<p><strong>Téléphone :</strong> ${escapeHtml(phone)}</p>` : ""}
      <p><strong>Prestation :</strong> ${escapeHtml(packName)}</p>
      ${isBookingFlow ? `<p><strong>Créneau :</strong> ${escapeHtml(bookingDate)} à ${escapeHtml(startTime)}</p>` : ""}
      ${amount ? `<p><strong>Montant :</strong> ${escapeHtml(String(amount))} F CFA</p>` : ""}
      ${notes ? `<p><strong>Notes :</strong> ${escapeHtml(notes)}</p>` : ""}
      ${splitHtml}
      <hr style="border:none;border-top:1px solid #E4E4E0;margin:20px 0;" />
      <p style="font-size:12px;color:#8C8C88;">
        ${
          source === "booking"
            ? "Réservation en attente de paiement — le client doit encore payer via Wave (CinetPay). Vous recevrez un nouvel email dès paiement vérifié."
            : source === "webhook"
            ? "Ce paiement a été vérifié automatiquement auprès de CinetPay (pas une déclaration client). Vous pouvez confirmer le rendez-vous."
            : "Ce client indique avoir payé via Wave. Vérifiez la réception sur votre compte Wave avant de confirmer la prestation."
        }
      </p>
    </div>
  `;

  await sendEmail({ RESEND_API_KEY, FROM_EMAIL, to: NOTIFY_EMAIL, subject: ownerSubject, html: ownerHtml });

  if (isBookingFlow && email) {
    const manageUrl = `${SITE_URL}/rdv/${manageToken}`;
    const clientSubject = `Votre rendez-vous Art Spirit est enregistré`;
    const clientHtml = `
      <div style="font-family: sans-serif; line-height: 1.6; color: #141412;">
        <h2 style="color:#E2001A;">C'est noté, ${escapeHtml(fullName || "")} !</h2>
        <p>Votre rendez-vous pour <strong>${escapeHtml(packName)}</strong> est enregistré :</p>
        <p style="font-size:18px;"><strong>${escapeHtml(bookingDate)} à ${escapeHtml(startTime)}</strong></p>
        <p>Vous pouvez consulter, modifier ou annuler ce rendez-vous à tout moment via ce lien, sans avoir besoin de créer de compte :</p>
        <p><a href="${manageUrl}" style="color:#E2001A;">${manageUrl}</a></p>
        <hr style="border:none;border-top:1px solid #E4E4E0;margin:20px 0;" />
        <p style="font-size:12px;color:#8C8C88;">Art Spirit Studio</p>
      </div>
    `;
    await sendEmail({ RESEND_API_KEY, FROM_EMAIL, to: email, subject: clientSubject, html: clientHtml });
  }

  return true;
}

async function sendEmail({ RESEND_API_KEY, FROM_EMAIL, to, subject, html }) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from: FROM_EMAIL, to: [to], subject, html }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Échec envoi Resend: ${errorBody}`);
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
