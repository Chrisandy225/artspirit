// Catalogue de tarifs, structuré par catégorie.
// Utilisé à la fois par la page /tarifs (affichage) et par le configurateur /creer-pack (calcul).

export const CATEGORIES = [
  { id: "studio", label: "Shootings Studio", icon: "Camera" },
  { id: "exterieur", label: "Shooting Extérieur", icon: "Sparkles" },
  { id: "evenementiel", label: "Événementiel", icon: "PartyPopper" },
];

export const PACKS = {
  studio: [
    {
      id: "basic",
      name: "Basic Package",
      subtitle: "1 tenue, 1 personne, Maquillage inclus",
      price: 25000,
      recommended: false,
      features: [
        "7 photos (5 traitées + 2 brutes)",
        "Retouche professionnelle",
        "1 rafraîchissement offert",
      ],
      note: "Livraison numérique incluse",
    },
    {
      id: "standard",
      name: "Standard Pack",
      subtitle: "2 tenues, 1 personne, Maquillage inclus",
      price: 35000,
      recommended: true,
      features: [
        "12 photos (8 traitées + 3 brutes)",
        "Retouche professionnelle",
        "1 rafraîchissement offert",
      ],
      note: "Livraison numérique incluse",
    },
    {
      id: "anniversaire",
      name: "Pack Anniversaire",
      subtitle: "2 tenues, Déco + Vidéo shoot, Maquillage inclus",
      price: 40000,
      recommended: false,
      features: [
        "4 photos + 2 offertes",
        "Retouche professionnelle",
        "1 rafraîchissement offert",
      ],
      note: "Livraison numérique incluse",
    },
    {
      id: "special-portrait",
      name: "Special Portrait",
      subtitle: "4 personnes, 3 tenues, Maquillage + Décoration inclus",
      price: 60000,
      recommended: false,
      features: [
        "20 photos (15 traitées + 5 brutes)",
        "Retouche professionnelle avancée",
        "2 rafraîchissements offerts",
      ],
      note: "Livraison numérique incluse",
    },
  ],
  exterieur: [
    {
      id: "lookbook-essentiel",
      name: "Lookbook Essentiel",
      subtitle: "1 lieu, 1 tenue, 1 personne",
      price: 30000,
      recommended: false,
      features: ["10 photos retouchées", "1 lieu urbain au choix", "Livraison sous 72h"],
      note: "Livraison numérique incluse",
    },
    {
      id: "lookbook-signature",
      name: "Lookbook Signature",
      subtitle: "2 lieux, 2 tenues, 1 personne",
      price: 45000,
      recommended: true,
      features: ["18 photos retouchées", "2 lieux urbains au choix", "Lookbook PDF inclus"],
      note: "Livraison numérique incluse",
    },
  ],
  evenementiel: [
    {
      id: "essentiel-event",
      name: "Couverture Essentielle",
      subtitle: "Jusqu'à 3h, 1 photographe",
      price: 75000,
      recommended: false,
      features: ["40 photos retouchées", "Galerie en ligne privée", "Livraison sous 5 jours"],
      note: "Livraison numérique incluse",
    },
    {
      id: "premium-event",
      name: "Couverture Premium",
      subtitle: "Jusqu'à 6h, 1 photographe + assistant",
      price: 150000,
      recommended: true,
      features: ["100 photos retouchées", "Album personnalisé", "Livraison sous 7 jours"],
      note: "Livraison numérique incluse",
    },
  ],
};

// Catalogue d'options pour le configurateur "Créer mon pack".
// Chaque option a un prix unitaire — modifier ici met à jour tout le calcul automatiquement.
export const OPTIONS_CATALOG = [
  { id: "tenue-sup", label: "Tenue supplémentaire", unit: "par tenue", price: 5000, type: "counter" },
  { id: "personne-sup", label: "Personne supplémentaire", unit: "par personne", price: 7500, type: "counter" },
  { id: "maquillage", label: "Maquillage professionnel", price: 10000, type: "toggle" },
  { id: "decor", label: "Décor personnalisé", price: 15000, type: "toggle" },
  { id: "video", label: "Vidéo shoot (courte capsule)", price: 20000, type: "toggle" },
  { id: "tirage", label: "Tirage papier premium (lot de 5)", price: 12000, type: "toggle" },
  { id: "photos-sup", label: "Photos retouchées additionnelles", unit: "par photo", price: 2000, type: "counter" },
  { id: "express", label: "Livraison express (48h)", price: 15000, type: "toggle" },
];

export function formatFCFA(amount) {
  return `${amount.toLocaleString("fr-FR")} F CFA`;
}
