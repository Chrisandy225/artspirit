// POST /api/cinetpay/init-payment
// Initialise une transaction CinetPay Collect (Wave mis en avant côté UI).
//
// Deux appelants possibles :
//   - Reserver.jsx (flux calendrier) -> fournit `manageToken` (booking déjà créé
//     en base, statut "pending"). Le webhook s'en servira pour retrouver et
//     mettre à jour la bonne ligne dans `bookings`.
//   - PaymentCTA.jsx (configurateur /creer-pack, pas de booking en base) -> pas
//     de manageToken, tout transite par les metadata CinetPay.
//
// Remplace le flux déclaratif "j'ai payé, confirmer" : c'est désormais le
// webhook (api/cinetpay/webhook.js), après re-vérification serveur auprès de
// CinetPay, qui confirme réellement le paiement.

import { initCinetPayTransaction, computeSplit } from "../_lib/cinetpay.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Méthode non autorisée" });
  }

  const { manageToken, packName, amount, fullName, email, phone, returnPath } = req.body || {};

  if (!amount || !packName || !fullName) {
    return res.status(400).json({ error: "Champs requis manquants (amount, packName, fullName)" });
  }

  const baseUrl = process.env.SITE_URL || "https://artspirit.vercel.app";
  const transactionId = manageToken || `ART-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  const split = computeSplit(amount);

  // returnPath permet à chaque appelant de choisir où revenir après paiement
  // (ex: /reserver?paiement=retour&token=xxx pour le calendrier,
  //      /creer-pack?paiement=retour pour le configurateur).
  const returnUrl = returnPath
    ? `${baseUrl}${returnPath}`
    : `${baseUrl}/creer-pack?paiement=retour&ref=${transactionId}`;

  try {
    const { paymentUrl } = await initCinetPayTransaction({
      transactionId,
      amount,
      description: packName,
      customer: { fullName, email, phone },
      metadata: {
        manageToken: manageToken || null,
        fullName,
        email,
        phone,
        packName,
        amount,
        studioShare: split.studioShare,
        platformShare: split.platformShare,
        returnUrl,
      },
    });

    return res.status(200).json({ ok: true, paymentUrl, transactionId });
  } catch (err) {
    console.error("Erreur initialisation CinetPay:", err);
    return res.status(500).json({ error: "Échec de l'initialisation du paiement" });
  }
}
