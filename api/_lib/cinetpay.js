// Helpers CinetPay Collect (encaissement mobile money, Wave mis en avant côté UI)
// + calcul de la répartition studio / commission plateforme.
//
// Variables d'environnement à configurer (voir .env.example) :
//   CINETPAY_APIKEY          -> clé API (tableau de bord CinetPay > Intégration)
//   CINETPAY_SITE_ID         -> identifiant du site marchand
//   PLATFORM_COMMISSION_RATE -> ex: "0.10" pour 10% (optionnel, défaut 0.10)
//   SITE_URL                 -> déjà utilisée ailleurs dans le projet pour les liens /rdv/:token

const CINETPAY_INIT_URL = "https://api-checkout.cinetpay.com/v2/payment";
const CINETPAY_CHECK_URL = "https://api-checkout.cinetpay.com/v2/payment/check";

export const PLATFORM_COMMISSION_RATE = Number(
  process.env.PLATFORM_COMMISSION_RATE || "0.10"
);

/**
 * Répartition d'un paiement.
 * Règle retenue : le studio touche toujours (1 - taux) du montant affiché au
 * client, quel que soit l'opérateur mobile money utilisé — la plateforme
 * absorbe les frais CinetPay sur sa propre part. Un seul taux fixe, pas de
 * variable de frais à stocker ni à justifier au studio.
 */
export function computeSplit(totalAmount, rate = PLATFORM_COMMISSION_RATE) {
  const total = Math.round(Number(totalAmount) || 0);
  const studioShare = Math.round(total * (1 - rate));
  const platformShare = total - studioShare;
  return { total, studioShare, platformShare, rate };
}

/**
 * Crée une transaction CinetPay Collect restreinte au portefeuille mobile
 * money (canal "WALLET" : Wave, Orange, MTN, Moov). CinetPay ne permet pas de
 * forcer un unique opérateur côté API — Wave reste mis en avant dans l'UI.
 */
export async function initCinetPayTransaction({ transactionId, amount, description, customer, metadata }) {
  const apikey = process.env.CINETPAY_APIKEY;
  const siteId = process.env.CINETPAY_SITE_ID;
  const baseUrl = process.env.SITE_URL || "https://artspirit.vercel.app";

  if (!apikey || !siteId) {
    throw new Error("CINETPAY_APIKEY ou CINETPAY_SITE_ID manquant côté serveur");
  }

  const payload = {
    apikey,
    site_id: siteId,
    transaction_id: transactionId,
    amount: Math.round(amount),
    currency: "XOF",
    description: description || "Réservation Art Spirit",
    notify_url: `${baseUrl}/api/cinetpay/webhook`,
    return_url: metadata?.returnUrl || `${baseUrl}/creer-pack?paiement=retour&ref=${transactionId}`,
    channels: "WALLET",
    customer_name: customer?.fullName || "Client",
    customer_email: customer?.email || "client@artspirit-studio.com",
    customer_phone_number: customer?.phone || "0000000000",
    metadata: metadata ? JSON.stringify(metadata) : undefined,
  };

  const res = await fetch(CINETPAY_INIT_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = await res.json();

  if (data.code !== "201" || !data.data?.payment_url) {
    throw new Error(data.message || "Échec de l'initialisation du paiement CinetPay");
  }

  return { paymentUrl: data.data.payment_url, raw: data };
}

/**
 * Vérifie le statut réel d'une transaction auprès de CinetPay. À appeler
 * systématiquement côté webhook — on ne fait jamais confiance au seul appel
 * entrant, ni au navigateur du client qui revient sur return_url.
 */
export async function checkCinetPayTransaction(transactionId) {
  const apikey = process.env.CINETPAY_APIKEY;
  const siteId = process.env.CINETPAY_SITE_ID;

  const res = await fetch(CINETPAY_CHECK_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ apikey, site_id: siteId, transaction_id: transactionId }),
  });

  const data = await res.json();
  return data; // data.data.status vaut "ACCEPTED", "REFUSED", "PENDING", ...
}
