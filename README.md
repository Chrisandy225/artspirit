# Art Spirit — Site vitrine & configurateur de shooting

Site vitrine du studio photo **Art Spirit** (Abidjan) : présentation du studio, prestations, galerie, tarifs, configurateur de pack personnalisé et prise de contact.

---

## Sommaire

1. [Présentation du projet](#1-présentation-du-projet)
2. [Technologies utilisées](#2-technologies-utilisées)
3. [Structure des dossiers](#3-structure-des-dossiers)
4. [Installation depuis zéro](#4-installation-depuis-zéro)
5. [Lancer le projet sous VS Code](#5-lancer-le-projet-sous-vs-code)
6. [Modifier le contenu](#6-modifier-le-contenu)
7. [Modifier le design (couleurs, polices, espacements)](#7-modifier-le-design-couleurs-polices-espacements)
8. [Ajouter une page ou une section](#8-ajouter-une-page-ou-une-section)
9. [Le configurateur "Créer mon pack"](#9-le-configurateur-créer-mon-pack)
10. [Contact & réservation — circuit WhatsApp](#10-contact--réservation--circuit-whatsapp)
11. [Build de production](#11-build-de-production)
12. [Bonnes pratiques à respecter](#12-bonnes-pratiques-à-respecter)
13. [FAQ / Dépannage](#13-faq--dépannage)

---

## 1. Présentation du projet

Art Spirit est un studio de photographie à Abidjan (portrait, streetwear, événementiel). Ce site a pour objectifs :

- présenter le studio et ses prestations avec un rendu **premium et soigné** ;
- exposer une **galerie** filtrable par catégorie ;
- afficher des **tarifs** clairs par type de séance ;
- permettre à un client de **construire son propre pack** via un configurateur interactif (choix de formule, options, prix calculé en temps réel) ;
- collecter des **demandes de contact** qualifiées.

La direction artistique s'inspire du niveau de qualité et de la philosophie visuelle du studio Babi Lens (typographie soignée serif + sans-serif, hiérarchie claire, composants arrondis, animations discrètes), sans en copier le design — l'identité (couleurs, logo, contenus) est propre à Art Spirit.

---

## 2. Technologies utilisées

| Techno | Rôle |
|---|---|
| [React 18](https://react.dev) | Librairie UI |
| [Vite](https://vitejs.dev) | Bundler / serveur de dev (démarrage instantané, HMR) |
| [React Router v6](https://reactrouter.com) | Routing entre les pages |
| [Tailwind CSS](https://tailwindcss.com) | Styling utilitaire, thème centralisé (design tokens) |
| [Framer Motion](https://www.framer.com/motion/) | Animations (transitions de page, reveals, micro-interactions) |
| [lucide-react](https://lucide.dev) | Icônes SVG |
| [clsx](https://github.com/lukeed/clsx) | Composition conditionnelle de classes Tailwind |
| ESLint + Prettier | Qualité et cohérence du code |

Pas de backend traditionnel : une seule fonction serverless (`api/send-confirmation.js`, déployée automatiquement par Vercel) gère l'envoi de l'email de confirmation de paiement via Resend. Le reste (formulaire de contact) reste 100% WhatsApp, sans service tiers (voir section 10).

---

## 3. Structure des dossiers

```
art-spirit/
├── api/
│   └── send-confirmation.js   Fonction serverless (Vercel) : envoi email de confirmation via Resend
├── public/                    Fichiers statiques servis tels quels (favicon, logo, robots.txt)
├── src/
│   ├── assets/                Images et icônes utilisées dans le code (importées, optimisées au build)
│   ├── styles/
│   │   └── index.css          Directives Tailwind + le peu de CSS custom (fonts, keyframes spécifiques)
│   ├── components/
│   │   ├── layout/            Header, Footer, MobileMenu, PageWrapper — présents sur toutes les pages
│   │   ├── ui/                Composants génériques réutilisables (Button, Card, Badge, Accordion...)
│   │   └── sections/          Blocs de contenu propres à une zone de page (Hero, ServicesGrid...)
│   ├── pages/                 Une page = une route. Assemble des sections/ et composants ui/
│   │   └── CreerPack/steps/   Les 5 étapes du configurateur
│   ├── data/                  Contenu texte, tarifs, services, FAQ, coordonnées — séparé de la présentation
│   ├── lib/
│   │   └── whatsapp.js        Construction des liens/messages WhatsApp pré-remplis (contact + configurateur)
│   ├── hooks/                 Logique réutilisable (useReveal, useScrollHeader, usePackBuilder...)
│   ├── router/                Déclaration centralisée des routes
│   ├── App.jsx                Composant racine
│   └── main.jsx                Point d'entrée (monte React dans le DOM)
├── tailwind.config.js         Design tokens (couleurs, typographies, espacements, rayons, ombres)
├── vite.config.js
├── package.json
└── README.md
```

**Principe général** : `ui/` ne connaît rien du contenu métier, `sections/` assemble `ui/` avec du contenu, `pages/` assemble des `sections/` dans un ordre donné, `data/` fournit le contenu. Cette séparation permet de modifier un texte ou un tarif sans jamais toucher au JSX des composants visuels.

---

## 4. Installation depuis zéro

### Prérequis

- [Node.js](https://nodejs.org) version 18 ou supérieure (recommandé : 20 LTS)
- npm (fourni avec Node.js) ou pnpm/yarn si tu préfères
- Git

### Étapes

```bash
# 1. Cloner le dépôt
git clone <url-du-repo> art-spirit
cd art-spirit

# 2. Installer les dépendances
npm install

# 3. Lancer le serveur de développement
npm run dev
```

Le site est alors accessible sur **http://localhost:5173** (port par défaut de Vite, affiché dans le terminal).

---

## 5. Lancer le projet sous Visual Studio Code

1. Ouvrir le dossier `art-spirit` dans VS Code (`Fichier > Ouvrir le dossier...`).
2. Ouvrir un terminal intégré (`` Ctrl+` ``) et lancer `npm install` puis `npm run dev`.
3. Extensions recommandées (VS Code proposera de les installer automatiquement si un fichier `.vscode/extensions.json` est présent) :
   - **ESLint** — affiche les erreurs de lint directement dans l'éditeur
   - **Prettier - Code formatter** — formatage automatique à la sauvegarde
   - **Tailwind CSS IntelliSense** — autocomplétion des classes Tailwind, essentielle sur ce projet
   - **ES7+ React/Redux/React-Native snippets** — accélère l'écriture de composants
4. Activer le format automatique à la sauvegarde : `Fichier > Préférences > Paramètres`, chercher `Format On Save`, cocher la case.
5. Le site se recharge automatiquement dans le navigateur à chaque sauvegarde (Hot Module Reload de Vite) — inutile de relancer le serveur.

---

## 6. Modifier le contenu

Tout le contenu texte/chiffres vit dans `src/data/`, **jamais dans les composants**. Pour modifier :

| Je veux changer... | Fichier à ouvrir |
|---|---|
| Un texte de service, une description de prestation | `src/data/services.js` |
| Un tarif, un pack, ses inclusions | `src/data/pricing.js` |
| Un témoignage client | `src/data/testimonials.js` |
| Une question/réponse FAQ | `src/data/faq.js` |
| Les liens du menu de navigation | `src/data/navigation.js` |
| Le numéro WhatsApp, l'adresse, les horaires | `src/data/contact.js` |
| Le lien marchand Wave | `src/data/payment.js` |

Chaque fichier `data/` exporte un tableau d'objets simple. Exemple (`services.js`) :

```js
export const services = [
  {
    id: "shooting-studio",
    title: "Shooting Studio",
    description: "Des séances photo en studio avec éclairage professionnel...",
    icon: "Camera", // nom d'icône lucide-react
    highlights: ["Éclairage professionnel", "Décors variés", "Retouche incluse"],
  },
  // ...
];
```

Pour ajouter un service : ajouter un objet au tableau, il apparaîtra automatiquement sur la page grâce au `.map()` du composant `ServicesGrid`.

**Images** : à placer dans `src/assets/images/<catégorie>/` puis importer dans le fichier `data/` correspondant ou directement dans le composant. Ne jamais mettre d'image directement dans `public/` sauf pour le logo et le favicon (fichiers statiques globaux).

---

## 7. Modifier le design (couleurs, polices, espacements)

Tout se passe dans **`tailwind.config.js`**, section `theme.extend` — c'est le seul endroit à modifier pour un changement global.

### Couleurs

```js
colors: {
  ink: "#0A0A0A",
  paper: "#FAFAF8",
  brand: {
    red: "#E2001A",       // ← couleur d'accent principale, à changer ici uniquement
    redHover: "#B90015",
  },
}
```

Après modification, toutes les classes `bg-brand-red`, `text-brand-red`, `border-brand-red` utilisées dans le code se mettent à jour automatiquement — aucune autre modification nécessaire.

### Polices

Les polices sont chargées dans `index.html` (balises `<link>` Google Fonts) et référencées dans `tailwind.config.js` :

```js
fontFamily: {
  display: ["Fraunces", "serif"],   // titres — serif éditoriale, plus de caractère qu'une serif classique
  body: ["Manrope", "sans-serif"],  // corps de texte / UI
}
```

Pour changer de police : remplacer le lien Google Fonts dans `index.html` et le nom ici. Les classes `font-display` et `font-body` utilisées partout dans le code se mettent à jour automatiquement.

### Espacements, rayons, ombres

Même logique : modifier les valeurs dans `theme.extend.spacing`, `borderRadius`, `boxShadow` de `tailwind.config.js`. Ne jamais utiliser de valeurs Tailwind arbitraires (`p-[37px]`) dans le code — toujours passer par un token du thème pour garder la cohérence.

---

## 8. Ajouter une page ou une section

### Ajouter une nouvelle page

1. Créer un dossier dans `src/pages/MaNouvellePage/` avec un fichier `MaNouvellePage.jsx`.
2. Composer la page en assemblant des composants de `src/components/sections/` (et en créer de nouveaux si besoin, dans le même style que les existants).
3. Déclarer la route dans `src/router/AppRouter.jsx` :

```jsx
<Route path="/ma-nouvelle-page" element={<MaNouvellePage />} />
```

4. Ajouter le lien dans `src/data/navigation.js` pour qu'il apparaisse dans le header/menu mobile.

### Ajouter une nouvelle section réutilisable

1. Créer le composant dans `src/components/sections/MaSection/MaSection.jsx`.
2. Utiliser exclusivement des composants `ui/` existants (`Button`, `Card`, `SectionHeading`...) et des classes Tailwind via les tokens du thème.
3. Envelopper dans `<Reveal>` si la section doit apparaître avec une animation au scroll, cohérente avec le reste du site.
4. Importer et utiliser la section dans la ou les pages concernées.

---

## 9. Le configurateur "Créer mon pack"

Page `/creer-pack`, composant racine `src/pages/CreerPack/CreerPack.jsx`.

- **5 étapes** définies dans `src/pages/CreerPack/steps/` : type de séance → formule de base → options → récapitulatif → coordonnées.
- **État et calcul de prix** centralisés dans le hook `src/hooks/usePackBuilder.js` (basé sur `useReducer`) — aucune logique de prix dans les composants d'affichage.
- **Catalogue de prix** entièrement piloté par `src/data/pricing.js` : pour ajouter une option ou changer un prix, il suffit de modifier ce fichier, le calcul se met à jour automatiquement.
- **Persistance** : la sélection en cours est sauvegardée dans `sessionStorage` pour survivre à un rechargement accidentel de la page.
- **Envoi final** : le récapitulatif (formule + options + total + coordonnées) est transformé en message WhatsApp via `src/lib/whatsapp.js`, qui ouvre directement la conversation avec le message prêt à envoyer — même circuit que le formulaire de contact (voir section 10).

Pour ajouter une nouvelle option au configurateur : l'ajouter dans `data/pricing.js` (avec son prix), puis l'afficher dans `StepOptions.jsx` — le calcul du total la prendra en compte automatiquement via le reducer.

---

## 10. Paiement (Wave) & confirmation — comment ça marche

**Réservation = paiement direct**, pas juste une prise de contact. Le flux :

1. Le client choisit un pack (page Tarifs, aperçu Accueil, ou configurateur) et clique **"Payer avec Wave"** → ouvre le lien marchand Wave (`src/data/payment.js`, `WAVE_MERCHANT_LINK`) avec le montant pré-rempli en paramètre d'URL.
2. Une fois payé sur Wave, le client revient sur le site et clique **"J'ai payé, confirmer"**.
3. Ce clic déclenche deux choses en parallèle :
   - Un **email de confirmation** envoyé à l'adresse pro Art Spirit via **Resend**, grâce à une petite fonction serverless (`api/send-confirmation.js`) — c'est le seul "backend" du projet, une fonction, pas un serveur à gérer.
   - Un **message WhatsApp de secours** avec le même récapitulatif, au cas où l'email échouerait (config manquante, réseau...) — le client n'est jamais bloqué.

⚠️ **Important — le lien Wave actuel est un lien de test.** Avant la mise en production, remplacer `WAVE_MERCHANT_LINK` dans `src/data/payment.js` par le vrai lien marchand Wave définitif d'Art Spirit.

⚠️ **Wave ne notifie pas automatiquement le site du paiement** (pas de webhook branché ici) — la confirmation email/WhatsApp repose sur le client qui clique "J'ai payé, confirmer" après son paiement. **Toujours vérifier la réception réelle du paiement sur le compte Wave** avant de livrer la prestation.

### Configuration de l'email (Resend)

La fonction `api/send-confirmation.js` a besoin de 2-3 variables d'environnement, à définir dans **Vercel > Settings > Environment Variables** (voir `.env.example` à la racine) :

| Variable | Rôle |
|---|---|
| `RESEND_API_KEY` | Clé API Resend ([resend.com/api-keys](https://resend.com/api-keys)) |
| `NOTIFY_EMAIL` | Email pro Art Spirit qui reçoit les confirmations |
| `FROM_EMAIL` | Adresse d'envoi (par défaut `onboarding@resend.dev`, fonctionne sans domaine vérifié pour tester ; en prod, vérifier un domaine sur resend.com/domains pour un envoi depuis `contact@artspirit-studio.com` par exemple) |

Sans ces variables configurées, l'email échoue silencieusement côté serveur (erreur loggée) mais **le WhatsApp de secours part quand même** — aucune demande n'est perdue.

### Numéro WhatsApp

- Le numéro WhatsApp Art Spirit est défini **une seule fois**, dans `src/data/contact.js` (`WHATSAPP_NUMBER`). Pour le changer, une seule ligne à modifier — tous les boutons du site se mettent à jour automatiquement.
- `src/lib/whatsapp.js` expose `buildWhatsAppLink(message)`, qui encode le message et construit l'URL `https://wa.me/...`.
- **Bouton "Nous appeler"** : lien `tel:` classique.
- **Formulaire de contact** (`/contact`) : à la soumission, tous les champs remplis (nom, email, téléphone, type de projet, statut, budget, délai, description) sont assemblés en un message lisible, puis WhatsApp s'ouvre avec ce message prêt à envoyer.

Pour ajuster le format des messages générés, tout se passe dans `src/lib/whatsapp.js`.

---

## 11. Build de production

```bash
npm run build
```

Génère un dossier `dist/` contenant les fichiers statiques optimisés (HTML/CSS/JS minifiés, assets hashés pour le cache navigateur).

Pour prévisualiser le build en local avant déploiement :

```bash
npm run preview
```

### Déploiement

Le dossier `dist/` peut être déployé sur n'importe quel hébergeur de fichiers statiques :

- **Vercel** ou **Netlify** : connecter le dépôt Git, build command `npm run build`, output directory `dist` — déploiement automatique à chaque push.
- **Hébergement classique (OVH, etc.)** : uploader le contenu de `dist/` à la racine du domaine.

⚠️ Le site utilise React Router en mode navigateur (URLs propres type `/tarifs`) : il faut configurer une **redirection catch-all vers `index.html`** côté hébergeur pour que les routes fonctionnent au rechargement direct (rewrite rule `/* → /index.html`). Vercel et Netlify gèrent ça automatiquement pour les projets Vite/React ; sur un hébergement classique, ajouter un fichier `.htaccess` (Apache) ou équivalent Nginx.

---

## 12. Bonnes pratiques à respecter

- **Ne jamais coder de couleur, taille ou espacement en dur** dans le JSX — toujours passer par un token Tailwind défini dans `tailwind.config.js`.
- **Ne jamais mettre de texte ou de tarif directement dans un composant** — toujours passer par `src/data/`.
- **Un composant `ui/` ne doit jamais connaître le contenu métier** (pas de "Shooting Studio" écrit en dur dans `Card.jsx` par exemple).
- **Utiliser `clsx`** pour composer des classes conditionnelles plutôt que des templates strings manuels.
- **Respecter le lint** : lancer `npm run lint` avant de commit, corriger les erreurs plutôt que les ignorer.
- **Formater avec Prettier** avant chaque commit (automatique si l'option "Format on Save" est activée dans VS Code).
- **Nommer les composants et fichiers en PascalCase** (`ServicesGrid.jsx`), les fichiers de données en camelCase (`pricing.js`).
- **Un commit = un changement logique**, avec un message clair (éviter "fix", "update" sans contexte).
- **Tester le responsive** (mobile/tablette/desktop) à chaque ajout de section, pas seulement à la fin.
- **Ne pas dupliquer un composant pour une petite variante** : ajouter une prop/variante au composant existant plutôt que copier-coller.

---

## 13. FAQ / Dépannage

**Le site ne démarre pas après `npm install` ?**
Vérifier la version de Node.js (`node -v`, doit être ≥ 18). Supprimer `node_modules` et `package-lock.json`, relancer `npm install`.

**Les classes Tailwind que j'ajoute n'ont aucun effet ?**
Vérifier que le fichier modifié est bien inclus dans le `content` de `tailwind.config.js` (`./src/**/*.{js,jsx}`). Redémarrer le serveur de dev si besoin.

**Comment changer le numéro WhatsApp ?**
Une seule ligne à modifier : `WHATSAPP_NUMBER` dans `src/data/contact.js`. Tous les boutons "Réserver", "Nous appeler" (via `tel:`), le formulaire de contact et le configurateur se mettent à jour automatiquement.

**Le bouton WhatsApp n'ouvre rien en local (localhost) ?**
Normal sur certains navigateurs desktop sans WhatsApp Desktop installé — `wa.me` fonctionne correctement une fois le site en ligne ou testé depuis un mobile avec WhatsApp installé.

**Comment changer le logo ?**
Remplacer `public/logo-art-spirit.png` par le nouveau fichier (garder le même nom, ou mettre à jour la référence dans `Header.jsx` et `Footer.jsx` si le nom change).

---

## Licence

Projet propriétaire — Art Spirit Studio, Abidjan. Tous droits réservés.
