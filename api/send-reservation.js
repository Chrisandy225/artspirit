// Fonction serverless Vercel — envoie un email de confirmation de réservation
// via Resend (https://resend.com) dès qu'un client indique avoir payé sur Wave.
//
// Variables d'environnement à configurer sur Vercel (Project Settings > Environment Variables) :
//   RESEND_API_KEY   -> clé API Resend (resend.com/api-keys)
//   BUSINESS_EMAIL   -> email pro d'Art Spirit qui reçoit les réservations (ex: contact@artspirit-studio.com)
//   FROM_EMAIL       -> adresse d'envoi. Tant que le domaine artspirit-studio.com n'est pas
//                        vérifié sur Resend, utiliser "onboarding@resend.dev" (fonctionne direct,
//                        aucune configuration DNS nécessaire, idéal pour tester).

const RESEND_API_URL = "https://api.resend.com/emails";

function escapeHtml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function buildBusinessEmailHtml(data) {
  const { fullName, email, phone, date, message, sessionType, formula, options, total } = data;
  return `
    <div style="font-family: sans-serif; max-width: 560px; margin: 0 auto;">
      <h2 style="color:#E2001A;">Nouvelle réservation — paiement Wave signalé</h2>
      <p>Un client indique avoir payé via Wave. Merci de vérifier la réception du paiement dans l'historique Wave avant de confirmer le rendez-vous.</p>
      <table style="width:100%; border-collapse: collapse; margin-top: 16px;">
        <tr><td style="padding:6px 0; color:#555;">Nom</td><td style="padding:6px 0; font-weight:600;">${escapeHtml(fullName)}</td></tr>
        ${email ? `<tr><td style="padding:6px 0; color:#555;">Email</td><td style="padding:6px 0;">${escapeHtml(email)}</td></tr>` : ""}
        ${phone ? `<tr><td style="padding:6px 0; color:#555;">Téléphone</td><td style="padding:6px 0;">${escapeHtml(phone)}</td></tr>` : ""}
        ${date ? `<tr><td style="padding:6px 0; color:#555;">Date souhaitée</td><td style="padding:6px 0;">${escapeHtml(date)}</td></tr>` : ""}
        <tr><td style="padding:6px 0; color:#555;">Séance</td><td style="padding:6px 0;">${escapeHtml(sessionType)}</td></tr>
        <tr><td style="padding:6px 0; color:#555;">Formule</td><td style="padding:6px 0;">${escapeHtml(formula)}</td></tr>
        ${options?.length ? `<tr><td style="padding:6px 0; color:#555;">Options</td><td style="padding:6px 0;">${escapeHtml(options.join(", "))}</td></tr>` : ""}
        <tr><td style="padding:6px 0; color:#555;">Total</td><td style="padding:6px 0; font-weight:700; color:#E2001A;">${escapeHtml(total)}</td></tr>
      </table>
      ${message ? `<p style="margin-top:16px;"><strong>Message :</strong><br/>${escapeHtml(message)}</p>` : ""}
    </div>
  `;
}

function buildClientEmailHtml(data) {
  const { fullName, sessionType, formula, total } = data;
  return `
    <div style="font-family: sans-serif; max-width: 560px; margin: 0 auto;">
      <h2 style="color:#E2001A;">Réservation reçue — Art Spirit</h2>
      <p>Bonjour ${escapeHtml(fullName)},</p>
      <p>Nous avons bien reçu votre demande de réservation (${escapeHtml(sessionType)} — ${escapeHtml(formula)}, ${escapeHtml(total)}) ainsi que la confirmation de votre paiement Wave.</p>
      <p>Notre équipe vérifie la réception du paiement et vous recontacte très vite pour confirmer votre créneau.</p>
      <p style="margin-top:24px;">— L'équipe Art Spirit</p>
    </div>
  `;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Méthode non autorisée" });
    return;
  }

  const apiKey = process.env.RESEND_API_KEY;
  const businessEmail = process.env.BUSINESS_EMAIL || "contact@artspirit-studio.com";
  const fromEmail = process.env.FROM_EMAIL || "onboarding@resend.dev";

  if (!apiKey) {
    res.status(500).json({ error: "RESEND_API_KEY manquante côté serveur" });
    return;
  }

  const data = req.body || {};

  if (!data.fullName || (!data.email && !data.phone)) {
    res.status(400).json({ error: "Nom et email ou téléphone requis" });
    return;
  }

  try {
    const sendEmail = (payload) =>
      fetch(RESEND_API_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

    const results = [];

    results.push(
      await sendEmail({
        from: `Art Spirit <${fromEmail}>`,
        to: [businessEmail],
        subject: `Nouvelle réservation — ${data.fullName}`,
        html: buildBusinessEmailHtml(data),
      })
    );

    if (data.email) {
      results.push(
        await sendEmail({
          from: `Art Spirit <${fromEmail}>`,
          to: [data.email],
          subject: "Votre réservation Art Spirit",
          html: buildClientEmailHtml(data),
        })
      );
    }

    const failed = results.find((r) => !r.ok);
    if (failed) {
      const errBody = await failed.text();
      throw new Error(errBody);
    }

    res.status(200).json({ ok: true });
  } catch (err) {
    console.error("Erreur envoi email:", err);
    res.status(500).json({ error: "Échec de l'envoi de l'email" });
  }
}
