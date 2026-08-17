// Crée une session de paiement via l'API officielle Wave Business.
//
// ⚠️ CE FICHIER EST UN SQUELETTE — à ajuster une fois l'accès API Wave Business obtenu.
// Wave valide manuellement chaque demande d'accès professionnel ; les URLs d'endpoint,
// le format exact du payload et les headers d'authentification doivent être vérifiés
// dans la documentation officielle fournie par Wave au moment de l'activation
// (généralement transmise avec les identifiants API).
//
// ⚠️ NON UTILISÉ ACTUELLEMENT : le chemin de paiement réel du site est CinetPay
// Collect (voir api/cinetpay/*), qui fonctionne dès maintenant avec un simple
// compte marchand CinetPay, sans attendre de validation d'accès Wave Business.
// Ce fichier reste en place comme point de départ si l'accès Wave Business est
// obtenu plus tard (permettrait un paiement Wave natif, sans les ~2% de frais
// CinetPay). Tant que WAVE_API_KEY n'est pas définie, cette route répond
// volontairement en erreur contrôlée (fallback: true) — mais rien ne l'appelle
// plus depuis le frontend aujourd'hui.

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Méthode non autorisée" });
  }

  const WAVE_API_KEY = process.env.WAVE_API_KEY;

  if (!WAVE_API_KEY) {
    // Pas encore de clé API Wave Business configurée : on le signale proprement,
    // le frontend saura qu'il doit utiliser le lien de paiement statique en secours.
    return res.status(501).json({
      fallback: true,
      error: "API Wave Business non configurée (WAVE_API_KEY manquante).",
    });
  }

  const { amount, packName, fullName, email, phone } = req.body || {};

  if (!amount || !packName) {
    return res.status(400).json({ error: "Champs requis manquants (amount, packName)" });
  }

  try {
    // TODO : remplacer par l'endpoint officiel Wave Business une fois la doc reçue.
    // Exemple générique (à confirmer / ajuster) :
    const response = await fetch("https://api.wave.com/v1/checkout/sessions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${WAVE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount,
        currency: "XOF",
        error_url: `${getOrigin(req)}/creer-pack?payment=error`,
        success_url: `${getOrigin(req)}/creer-pack?payment=success`,
        client_reference: JSON.stringify({ packName, fullName, email, phone }),
      }),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      console.error("Erreur création session Wave:", errorBody);
      return res.status(502).json({ error: "Échec de création de la session de paiement Wave." });
    }

    const session = await response.json();

    // Adapter selon le nom réel du champ renvoyé par l'API Wave (souvent `wave_launch_url` ou équivalent).
    return res.status(200).json({ checkoutUrl: session.wave_launch_url || session.checkout_url });
  } catch (err) {
    console.error("Erreur create-checkout-session:", err);
    return res.status(500).json({ error: "Erreur serveur." });
  }
}

function getOrigin(req) {
  const proto = req.headers["x-forwarded-proto"] || "https";
  const host = req.headers["x-forwarded-host"] || req.headers.host;
  return `${proto}://${host}`;
}
