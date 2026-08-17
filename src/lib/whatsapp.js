import { WHATSAPP_NUMBER } from "../data/contact";

/**
 * Construit un lien wa.me avec un message pré-rempli et encodé.
 */
export function buildWhatsAppLink(message) {
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encoded}`;
}

/**
 * Ouvre WhatsApp dans un nouvel onglet avec le message donné.
 */
export function openWhatsApp(message) {
  window.open(buildWhatsAppLink(message), "_blank", "noopener,noreferrer");
}

/**
 * Message pour la réservation rapide d'un pack (bouton "Réserver" sur les cards tarifs).
 */
export function buildReservationMessage({ packName, price, category }) {
  return [
    `Bonjour Art Spirit,`,
    ``,
    `Je souhaite réserver le pack "${packName}"${category ? ` (${category})` : ""} à ${price}.`,
    `Pouvez-vous me confirmer les disponibilités ?`,
  ].join("\n");
}

/**
 * Message structuré à partir du formulaire de contact.
 */
export function buildContactMessage(fields) {
  const {
    fullName,
    email,
    phone,
    projectType,
    projectStatus,
    budget,
    timeline,
    description,
  } = fields;

  const lines = [
    `Bonjour Art Spirit,`,
    ``,
    `Je m'appelle ${fullName}.`,
    email ? `📧 ${email}` : null,
    phone ? `📱 ${phone}` : null,
    ``,
    projectType ? `Type de projet : ${projectType}` : null,
    projectStatus ? `Statut : ${projectStatus}` : null,
    budget ? `Budget estimé : ${budget}` : null,
    timeline ? `Délai souhaité : ${timeline}` : null,
    description ? `` : null,
    description ? `Description :` : null,
    description ? description : null,
  ].filter((line) => line !== null);

  return lines.join("\n");
}

/**
 * Message structuré à partir du récapitulatif complet du configurateur.
 */
export function buildPackBuilderMessage({ sessionType, formula, options, total, fields }) {
  const { fullName, email, phone, date, message } = fields;

  const lines = [
    `Bonjour Art Spirit,`,
    ``,
    `Je souhaite réserver le pack que j'ai configuré sur le site :`,
    ``,
    `Type de séance : ${sessionType}`,
    `Formule de base : ${formula}`,
    options?.length ? `Options : ${options.join(", ")}` : null,
    `Total estimé : ${total}`,
    ``,
    `Mes coordonnées :`,
    `Nom : ${fullName}`,
    email ? `📧 ${email}` : null,
    phone ? `📱 ${phone}` : null,
    date ? `Date souhaitée : ${date}` : null,
    message ? `` : null,
    message ? `Message : ${message}` : null,
  ].filter((line) => line !== null);

  return lines.join("\n");
}
