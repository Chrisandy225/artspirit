// Webhook Wave Business — reçoit la confirmation automatique de paiement
// et déclenche l'email de confirmation, sans aucune action du client.
//
// ⚠️ SQUELETTE à ajuster avec la doc officielle Wave (nom du header de signature,
// algorithme exact, structure du payload). Wave transmet en général :
//   - un header de signature (souvent type "Wave-Signature") à vérifier avec WAVE_WEBHOOK_SECRET
//   - un événement JSON avec le statut du paiement et les métadonnées transmises à la création
//
// ⚠️ NON UTILISÉ ACTUELLEMENT : le webhook réellement branché est
// api/cinetpay/webhook.js (CinetPay Collect). Conservé pour une bascule
// future si l'accès Wave Business est obtenu.
//
// Configurer l'URL de ce webhook dans le dashboard Wave Business une fois l'accès obtenu :
//   https://<votre-domaine>/api/wave/webhook

import crypto from "crypto";
import { sendConfirmationEmail } from "../_lib/sendConfirmationEmail.js";

export const config = {
  api: {
    bodyParser: false, // nécessaire pour vérifier la signature sur le corps brut
  },
};

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Méthode non autorisée" });
  }

  const rawBody = await getRawBody(req);
  const signature = req.headers["wave-signature"];
  const WAVE_WEBHOOK_SECRET = process.env.WAVE_WEBHOOK_SECRET;

  if (WAVE_WEBHOOK_SECRET) {
    const expected = crypto
      .createHmac("sha256", WAVE_WEBHOOK_SECRET)
      .update(rawBody)
      .digest("hex");

    if (signature !== expected) {
      console.error("Signature webhook Wave invalide.");
      return res.status(401).json({ error: "Signature invalide." });
    }
  } else {
    console.warn(
      "WAVE_WEBHOOK_SECRET non définie : signature non vérifiée (à corriger avant mise en prod)."
    );
  }

  let event;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return res.status(400).json({ error: "Payload JSON invalide." });
  }

  // Adapter selon le nom réel de l'événement Wave (ex: "checkout.session.completed")
  const isPaymentSuccess =
    event.type === "checkout.session.completed" || event.status === "succeeded";

  if (!isPaymentSuccess) {
    // On accuse quand même réception pour éviter les retries inutiles de Wave.
    return res.status(200).json({ received: true, ignored: true });
  }

  let metadata = {};
  try {
    metadata = JSON.parse(event.client_reference || event.data?.client_reference || "{}");
  } catch {
    metadata = {};
  }

  try {
    await sendConfirmationEmail({
      fullName: metadata.fullName,
      email: metadata.email,
      phone: metadata.phone,
      packName: metadata.packName || "Pack non identifié",
      amount: event.amount || event.data?.amount,
      source: "webhook",
    });
    return res.status(200).json({ received: true, emailSent: true });
  } catch (err) {
    console.error("Erreur envoi email depuis webhook Wave:", err.message);
    // On renvoie 200 quand même pour ne pas déclencher de retries Wave sur un problème email
    // (le paiement, lui, est bien confirmé) — mais on log l'erreur pour investigation.
    return res.status(200).json({ received: true, emailSent: false });
  }
}

function getRawBody(req) {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (chunk) => (data += chunk));
    req.on("end", () => resolve(data));
    req.on("error", reject);
  });
}
