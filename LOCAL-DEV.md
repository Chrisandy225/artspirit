# Lancer le projet en local

## ⚠️ Important : `npm run dev` seul ne suffit pas pour tester les réservations

Le site utilise des **fonctions serverless Vercel** dans le dossier `api/`
(`/api/availability`, `/api/bookings/create`, etc.). Ce sont de vraies routes
backend — pas juste du frontend statique.

`npm run dev` lance **seulement Vite** (le frontend). Vite ne sait pas exécuter
le code dans `api/*.js` : il essaie de servir ces fichiers comme du texte brut,
ce qui donne l'erreur `Unexpected token '/', "// GET /ap"... is not valid JSON`
dès qu'une page appelle `/api/...`.

**Pour tester le site en entier (frontend + réservations + paiement) :**

```bash
npm install
npm run dev:full
```

`dev:full` lance `vercel dev`, qui fait tourner Vite **et** les fonctions
`api/*.js` ensemble, exactement comme en production sur Vercel.

La première fois, `vercel dev` peut demander de lier le projet à un compte
Vercel (`vercel login` si pas déjà fait) — pas besoin de déployer, juste de
lier le dossier local à un projet Vercel pour que les variables d'environnement
(`.env.local`) soient chargées correctement pour les fonctions `api/`.

### Résumé

| Commande | Ce qui tourne | Quand l'utiliser |
|---|---|---|
| `npm run dev` | Frontend seul (Vite) | Retouches visuelles rapides, pas besoin de tester les rdv/paiement |
| `npm run dev:full` | Frontend + API (Vercel dev) | Tester le calendrier, les réservations, le paiement — bref, tout ce qui touche à `api/` |

Sur Vercel (production/preview), pas de souci : les deux tournent automatiquement
ensemble, ce détail ne concerne que le développement en local.
