# Art Spirit — Architecture du projet (proposition à valider)

> Ce document décrit l'architecture complète avant tout développement. Rien ne sera codé tant que ce document n'est pas validé.

---

## 1. Stack technique

| Domaine | Choix | Pourquoi |
|---|---|---|
| Framework | **React 18 + Vite** | Rapide, léger, standard pro, HMR instantané, build optimisé |
| Routing | **React Router v6** | Navigation multi-pages (Accueil, Studio, Prestations, Galerie, Contact...) |
| Styles | **Tailwind CSS**, thème centralisé (design tokens) | Mature, accélère le développement, responsive facilité, excellente maintenabilité |
| Animations | **Framer Motion** + hook `useReveal` (IntersectionObserver) pour les reveals au scroll | Cohérent avec l'effet "reveal" déjà présent dans ta v2, en plus robuste |
| Icônes | **lucide-react** | Cohérent avec les icônes fines/outline vues chez Babilens |
| Formulaires | Composant contrôlé React + validation simple, **envoi via message WhatsApp pré-rempli** (`wa.me`), pas de backend/service tiers | Le formulaire contact reste léger, aucun compte externe à configurer, cohérent avec la façon réelle dont Art Spirit gère ses demandes |
| Lint/format | ESLint + Prettier | Qualité de code constante |
| Gestion du build | Vite build → dossier `dist/` | Déploiement simple (Vercel/Netlify/Railway) |

**Tailwind organisé proprement** : tous les design tokens (couleurs, typographies, espacements, rayons, ombres, transitions) sont centralisés dans `tailwind.config.js` (`theme.extend`), pas éparpillés dans les classes. Le CSS personnalisé (`index.css`) reste minimal — uniquement pour ce que Tailwind ne couvre pas nativement (ex. `@font-face`, quelques keyframes, le style de `::selection`). Aucune couleur ou taille "en dur" dans le JSX : tout passe par les tokens du thème (`bg-brand-red`, `text-ink`, `rounded-pill`, etc.), donc changer une couleur ou un espacement global se fait à un seul endroit.

---

## 2. Arborescence complète du projet

```
art-spirit/
├── public/
│   ├── favicon.svg
│   ├── logo-art-spirit.png
│   └── robots.txt
│
├── src/
│   ├── assets/
│   │   ├── images/
│   │   │   ├── hero/
│   │   │   ├── gallery/
│   │   │   ├── services/
│   │   │   └── testimonials/
│   │   ├── icons/
│   │   └── fonts/              (si polices auto-hébergées plutôt que Google Fonts CDN)
│   │
│   ├── styles/
│   │   └── index.css           → @tailwind base/components/utilities + le peu de CSS custom
│   │                              (@font-face, keyframes non couvertes par Tailwind, ::selection)
│   │
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Header/
│   │   │   │   └── Header.jsx        → JSX + classes Tailwind, pas de fichier CSS séparé
│   │   │   ├── Footer/
│   │   │   │   └── Footer.jsx
│   │   │   ├── MobileMenu/
│   │   │   │   └── MobileMenu.jsx
│   │   │   └── PageWrapper/
│   │   │       └── PageWrapper.jsx   → layout commun + transitions de page (Framer Motion)
│   │   │
│   │   ├── ui/                        → composants génériques réutilisables
│   │   │   ├── Button.jsx             → variantes via props (primary/outline), classes Tailwind conditionnelles (cva ou clsx)
│   │   │   ├── Card.jsx
│   │   │   ├── Badge.jsx
│   │   │   ├── SectionHeading.jsx
│   │   │   ├── StatItem.jsx
│   │   │   ├── IconBadge.jsx
│   │   │   ├── Accordion.jsx         → réutilisé pour la FAQ
│   │   │   ├── Tabs.jsx              → réutilisé pour filtres galerie / catégories tarifs
│   │   │   └── Reveal.jsx            → wrapper d'animation au scroll (hook useReveal)
│   │   │
│   │   └── sections/                  → blocs propres à une page, composés de composants ui/
│   │       ├── Hero/
│   │       ├── StatsStrip/
│   │       ├── AboutSection/
│   │       ├── ServicesGrid/
│   │       ├── GalleryPreview/
│   │       ├── PricingTeaser/
│   │       ├── Testimonials/
│   │       ├── FAQSection/
│   │       └── FinalCTA/
│   │
│   ├── pages/
│   │   ├── Home/
│   │   │   └── Home.jsx
│   │   ├── Studio/
│   │   │   └── Studio.jsx
│   │   ├── Prestations/
│   │   ├── Galerie/
│   │   ├── Tarifs/
│   │   ├── CreerPack/
│   │   │   ├── CreerPack.jsx          → orchestre le stepper (usePackBuilder)
│   │   │   └── steps/
│   │   │       ├── StepType.jsx
│   │   │       ├── StepFormula.jsx
│   │   │       ├── StepOptions.jsx
│   │   │       ├── StepSummary.jsx
│   │   │       └── StepContact.jsx
│   │   ├── Contact/
│   │   └── NotFound/
│   │
│   ├── data/                          → contenu séparé de la présentation (facile à modifier)
│   │   ├── services.js
│   │   ├── pricing.js                 → packs de base ET catalogue d'options (prix unitaires) pour le configurateur
│   │   ├── testimonials.js
│   │   ├── faq.js
│   │   └── navigation.js
│   │   └── contact.js                 → WHATSAPP_NUMBER, infos pratiques (adresse, horaires, email)
│   │
│   ├── lib/
│   │   └── whatsapp.js                → buildWhatsAppLink() + construction des messages formatés
│   │
│   ├── hooks/
│   │   ├── useReveal.js               → IntersectionObserver pour animations au scroll
│   │   ├── useScrollHeader.js         → header qui change de style au scroll
│   │   ├── usePackBuilder.js          → logique + calcul de prix du configurateur (useReducer)
│   │   └── useMediaQuery.js
│   │
│   ├── router/
│   │   └── AppRouter.jsx              → définition des routes
│   │
│   ├── App.jsx
│   └── main.jsx
│
├── .eslintrc.cjs
├── .prettierrc
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

**Logique de séparation :**
- `ui/` = briques génériques sans logique métier (un `Button` ne sait pas ce qu'il fait, juste comment il a l'air).
- `sections/` = assemblages de briques `ui/` avec du contenu spécifique à une zone de page (ex: `ServicesGrid` sait qu'il affiche des services).
- `pages/` = assemblage de `sections/` dans un ordre donné pour former une route.
- `data/` = tout le contenu texte/chiffres est extrait des composants → **tu pourras changer un tarif ou un texte sans toucher au JSX**.

---

## 3. Structure des pages prévues

| Page | Route | Contenu principal |
|---|---|---|
| **Accueil** | `/` | Hero, bande stats, aperçu à propos, aperçu services, aperçu galerie, aperçu tarifs, témoignages, FAQ courte, CTA final |
| **Studio / À propos** | `/studio` | Histoire du studio, équipe éventuelle, valeurs, équipement, photos du lieu |
| **Prestations** | `/prestations` | Détail complet de chaque type de shooting (studio, streetwear, événementiel...) |
| **Galerie** | `/galerie` | Masonry complet avec filtres par catégorie |
| **Tarifs** | `/tarifs` | Tous les packs détaillés par catégorie, avec onglets (Studio / Extérieur / Événementiel), comme chez Babilens |
| **Créer mon pack** | `/creer-pack` | Configurateur : le client choisit tenues, options (maquillage, décor, vidéo...), et obtient une estimation avant d'envoyer sa demande |
| **Contact** | `/contact` | Formulaire complet (nom, email, téléphone, type de projet, statut du projet, budget estimé, délai souhaité, description) → génère un message WhatsApp pré-rempli à l'envoi + bouton WhatsApp direct + bouton appel + infos pratiques |
| **404** | `*` | Page d'erreur cohérente avec la DA |

**Sur "Créer mon pack"** : configurateur interactif réel, en plusieurs étapes (stepper), pas un simple lien vers le contact. Détail en section 3bis.

Chaque page réutilise les mêmes composants `ui/` et `layout/` → cohérence garantie sans dupliquer de code.

---

## 3bis. Configurateur "Créer mon pack" — spécification

Un vrai outil, pas une simple redirection. Parcours en **stepper à 5 étapes**, avec récapitulatif live et calcul de prix en temps réel.

**Étape 1 — Type de séance**
Cartes cliquables : Studio / Extérieur (Streetwear) / Événementiel. Détermine les options disponibles ensuite.

**Étape 2 — Formule de base**
Choix parmi les packs existants de la catégorie sélectionnée (Essentiel, Signature, Portrait Complet, etc. — ceux définis dans `data/pricing.js`) **ou** démarrage "sur mesure" à partir d'une base minimale.

**Étape 3 — Options**
Cases à cocher / stepper numérique selon l'option :
- Nombre de tenues supplémentaires (+X F CFA/tenue)
- Nombre de personnes supplémentaires
- Maquillage professionnel (oui/non)
- Décor personnalisé (oui/non)
- Vidéo shoot (oui/non)
- Tirage papier premium (oui/non)
- Nombre de photos retouchées additionnelles
- Délai de livraison (standard / express 48h avec supplément)

Chaque option a un prix défini dans `data/pricing.js` → **aucun prix en dur dans le JSX**, tout est piloté par la donnée.

**Étape 4 — Récapitulatif**
Résumé complet : formule choisie + toutes les options + **total estimé en F CFA**, calculé en temps réel à chaque étape (visible aussi en barre latérale/sticky pendant tout le parcours, pas seulement à la fin).

**Étape 5 — Coordonnées & envoi**
Nom, email, téléphone, date souhaitée, message optionnel. Le récapitulatif complet (formule + options + total + coordonnées) génère un **message WhatsApp pré-rempli** (via `wa.me/22550182565?text=...`) et ouvre directement la conversation — même circuit d'envoi que le formulaire de contact (fonction utilitaire partagée `buildWhatsAppMessage`).

**Détails techniques :**
- État du configurateur géré par un hook dédié `usePackBuilder` (reducer interne : `useReducer`) → logique de calcul centralisée et testable, séparée de l'affichage.
- Chaque étape = un composant dans `pages/CreerPack/steps/` (`StepType.jsx`, `StepFormula.jsx`, `StepOptions.jsx`, `StepSummary.jsx`, `StepContact.jsx`).
- Navigation : retour possible à une étape précédente sans perdre les choix déjà faits.
- Validation par étape avant de pouvoir avancer (ex. impossible de passer à l'étape 2 sans avoir choisi un type de séance).
- Persistance de session : `sessionStorage` pour ne pas perdre la sélection si le client recharge la page par erreur.
- Responsive mobile : stepper en plein écran avec barre de progression en haut, récap accessible via un bouton flottant "Voir mon estimation" plutôt qu'une sidebar fixe (peu de place en mobile).

---

## 4. Direction artistique — ce qui est repris de Babilens vs ce qui est propre à Art Spirit

### Repris de l'esprit Babilens (sans copier)
- Contraste **serif élégante pour les titres** + **sans-serif claire pour le corps/UI**
- Hiérarchie douce : casse normale (pas de tout-caps systématique sur les gros titres)
- Boutons et badges **très arrondis** (pill-shape)
- Cards avec **coins arrondis moyens**, fond légèrement contrasté par rapport au fond de section
- Une **seule couleur d'accent** utilisée avec parcimonie (chiffres clés, mot mis en avant, boutons primaires, icônes)
- Respiration généreuse entre les sections, animations de reveal au scroll discrètes
- Header qui se transforme subtilement au scroll
- Menu mobile plein écran avec grands liens espacés

### Propre à Art Spirit (conservé/adapté)
- **Couleurs** : noir `#0A0A0A`, blanc cassé `#FAFAF8`, **rouge `#E2001A`** comme accent unique (au lieu de l'orange)
- **Logo** : "Art S◆pirit" avec le losange rouge dans le O, repris tel quel comme identité de marque
- **Contenus** : tous les textes, tarifs, services réels d'Art Spirit
- **Typographies à définir** (voir section 5) : une paire différente de Babilens, avec une identité propre, mais du même niveau de qualité et de la même philosophie serif + sans-serif

### Typographie retenue ✅
**Cormorant Garamond** (serif classique chic, pour les titres) + **Manrope** (sans-serif géométrique douce, pour le corps/UI).
Les deux sont dispo sur Google Fonts, chargées via `@font-face`/`<link>` avec les graisses nécessaires uniquement (400/500/600/700 pour Manrope, 500/600 pour Cormorant) pour rester léger en performance.

### Photos
Placeholders Unsplash en attendant les vraies photos du studio/portfolio (facilement remplaçables ensuite, un seul point à modifier : `src/data/*.js` et `src/assets/images/`).

---

## 5. Organisation des styles (design tokens dans Tailwind)

Tout part de `tailwind.config.js`, où le thème est étendu avec les tokens Art Spirit :

```js
// tailwind.config.js
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0A0A0A",          // noir principal
        paper: "#FAFAF8",        // blanc cassé
        brand: {
          red: "#E2001A",
          redHover: "#B90015",
        },
        grey: {
          400: "#8C8C88",
          700: "#3A3A38",
        },
        surface: {
          card: "#141414",       // fond des cards, légèrement plus clair que le fond
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "serif"],  // titres (police à valider)
        body: ["var(--font-body)", "sans-serif"],    // corps/UI (police à valider)
      },
      fontSize: {
        hero: "clamp(2.5rem, 8vw, 6.5rem)",
        h1: "clamp(2rem, 5vw, 3.6rem)",
        h2: "clamp(1.75rem, 4vw, 2.5rem)",
      },
      spacing: {
        // Tailwind a déjà une échelle cohérente (4px de base) → réutilisée directement,
        // extensions seulement si besoin d'un espacement spécifique à la DA
        section: "7.5rem",   // padding vertical standard des sections (~120px)
      },
      borderRadius: {
        card: "1rem",
        pill: "999px",
      },
      boxShadow: {
        card: "0 8px 24px -8px rgba(0,0,0,0.4)",
      },
      transitionTimingFunction: {
        default: "cubic-bezier(0.4, 0, 0.2, 1)",
      },
    },
  },
  plugins: [],
};
```

**Règles d'usage :**
- Aucune couleur/taille arbitraire (`bg-[#E2001A]`) dans le JSX — toujours via le token (`bg-brand-red`).
- Les variantes de composants `ui/` (`Button`, `Badge`, `Card`...) encapsulent les combinaisons de classes Tailwind avec `clsx` (ou `cva` pour des variantes plus complexes) → le reste du code appelle `<Button variant="primary">`, pas une liste de classes à chaque usage.
- Le CSS custom dans `src/styles/index.css` reste minimal : directives Tailwind, `@font-face` pour les polices auto-hébergées, `::selection`, et les quelques `@keyframes` non triviales à faire en Tailwind pur.
- Changer le rouge de la marque, un rayon ou un espacement global = une seule modification dans `tailwind.config.js`, répercutée partout automatiquement.

---

## 6. Animations

- `useReveal` : hook générique basé sur `IntersectionObserver`, réutilisable partout (remplace le `.reveal` + script global de ta v1, en plus propre et réutilisable par composant).
- Framer Motion utilisé uniquement pour : transitions de page (fade/slide léger au changement de route), micro-interactions sur les boutons/cards, ouverture du menu mobile et de l'accordéon FAQ.
- Pas d'animation lourde ou gadget : discrétion et fluidité, dans l'esprit Babilens.

---

## 7. Maintenabilité et évolutivité

- **Contenu séparé du code** (`data/*.js`) → toi ou un dev futur peut changer un tarif, un texte, une photo sans toucher au JSX.
- **Composants génériques réutilisables** (`ui/`) → ajouter une nouvelle page = assembler des briques existantes, rarement en créer de nouvelles.
- **Design tokens centralisés dans `tailwind.config.js`** → rebranding ou ajustement visuel rapide, à un seul endroit.
- **Variantes de composants encapsulées** (`Button`, `Card`, `Badge`...) → pas de classes Tailwind dupliquées partout, un seul point de vérité par composant.
- **Router centralisé** (`router/AppRouter.jsx`) → ajouter une page = 1 ligne de route + 1 dossier dans `pages/`.
- **ESLint + Prettier** → code cohérent même si plusieurs personnes touchent au projet.
- **README.md complet** (livré juste après validation de cette architecture) → tout dev peut reprendre le projet sans toi.

---

## 8. Circuit WhatsApp — formulaire & configurateur

Aucun backend, aucun service tiers : toutes les demandes (contact et configurateur) aboutissent sur WhatsApp.

**Numéro centralisé** : `WHATSAPP_NUMBER = "22550182565"`, défini **une seule fois** dans `src/data/contact.js`, jamais en dur ailleurs dans le code.

**Fonction utilitaire partagée** (`src/lib/whatsapp.js`) :

```js
export const WHATSAPP_NUMBER = "22550182565";

export function buildWhatsAppLink(message) {
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encoded}`;
}
```

**Usages :**
- Boutons "Réserver" sur les cards de tarifs → `buildWhatsAppLink("Bonjour, je souhaite réserver le pack [Nom] à [Prix] F CFA.")`
- Bouton "Nous appeler" → simple lien `tel:+22550182565`
- Formulaire de contact (page `/contact`) → à la soumission, construit un message structuré à partir de tous les champs remplis (nom, email, téléphone, type de projet, statut, budget, délai, description), puis ouvre `buildWhatsAppLink(message)` dans un nouvel onglet.
- Dernière étape du configurateur (`StepContact.jsx`) → même logique, message généré automatiquement à partir du récapitulatif complet (formule + options + total + coordonnées).

Message type généré par le formulaire de contact :

```
Bonjour Art Spirit,

Je m'appelle Jean Dupont.
📧 jean@email.com
📱 +225 07 XX XX XX XX

Type de projet : Shooting Studio
Statut : Nouveau projet
Budget estimé : 50 000 - 100 000 F CFA
Délai souhaité : Dans 2 semaines

Description :
Séance portrait pour...
```

Avantage : zéro compte à créer, zéro configuration serveur, fonctionne immédiatement en production, et correspond exactement à la façon dont Art Spirit traite ses demandes au quotidien.

---

## 9. Récapitulatif validé ✅

1. Stack : React + Vite + Tailwind CSS + React Router + Framer Motion + ESLint/Prettier
2. Arborescence : validée
3. Pages : Accueil, Studio, Prestations, Galerie, Tarifs, Créer mon pack (vrai configurateur 5 étapes), Contact
4. Typographie : Cormorant Garamond (titres) + Manrope (corps/UI)
5. Photos : placeholders Unsplash en attendant les vraies photos
6. Contact/réservation : 100% WhatsApp (+225 50 18 25 65), formulaire complet façon Babilens qui génère un message pré-rempli, pas de backend

Tout est validé. Prochaine étape : rédaction du `README.md` complet, puis démarrage du code.
