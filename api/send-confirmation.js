// Confirmation MANUELLE (flux actuel de secours, tant que l'API Wave Business n'est pas branchée).
// Le client clique "J'ai payé, confirmer" après avoir payé sur le lien Wave statique.
// Une fois l'API Wave Business active, /api/wave/webhook.js prend le relais automatiquement
// et ce endpoint devient un simple filet de sécurité.

import { sendConfirmationEmail } from "./_lib/sendConfirmationEmail.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Méthode non autorisée" });
  }

  const { fullName, email, phone, packName, amount, notes } = req.body || {};

  if (!fullName || !packName) {
    return res.status(400).json({ error: "Champs requis manquants (fullName, packName)" });
  }

  try {
    await sendConfirmationEmail({
      fullName,
      email,
      phone,
      packName,
      amount,
      notes,
      source: "manual",
    });
    return res.status(200).json({ success: true });
  } catch (err) {
    console.error("Erreur send-confirmation:", err.message);
    return res.status(500).json({ error: err.message });
  }
}
