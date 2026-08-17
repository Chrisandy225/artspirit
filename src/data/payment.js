// Configuration du paiement Wave.
// WAVE_MERCHANT_LINK = lien marchand Wave (mode test pour l'instant, à remplacer par le lien définitif).
// Le lien accepte un paramètre `amount` pour pré-remplir le montant côté Wave.

export const WAVE_MERCHANT_LINK = "https://pay.wave.com/m/M_ci_kA87zfJfachD/c/ci/";

export function buildWavePaymentLink(amount) {
  if (!amount) return WAVE_MERCHANT_LINK;
  return `${WAVE_MERCHANT_LINK}?amount=${Math.round(amount)}`;
}
