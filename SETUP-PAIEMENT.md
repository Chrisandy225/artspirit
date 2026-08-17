# Art Spirit — paiement CinetPay (Wave) + réservations + commission

## Ce qui a été fait
- Système de réservation par créneaux (Supabase) : `/reserver` verrouille un
  créneau, `/rdv/:token` permet au client de consulter/annuler sans compte.
- Le paiement passe désormais par **CinetPay Collect** (Wave mis en avant),
  aussi bien depuis le calendrier (`/reserver`) que depuis le configurateur
  de pack (`/creer-pack`). Fini le flux déclaratif "j'ai payé, confirmer" —
  c'est un webhook serveur (`api/cinetpay/webhook.js`) qui **revérifie
  lui-même** le paiement auprès de CinetPay avant de confirmer quoi que ce
  soit, aussi bien la réservation en base que les emails envoyés.
- **Répartition automatique studio / commission plateforme.** L'email envoyé
  au studio après chaque paiement vérifié affiche : montant total, part
  studio (90% par défaut, configurable via `PLATFORM_COMMISSION_RATE`),
  commission plateforme (10%, frais CinetPay inclus dedans — le studio touche
  toujours son pourcentage fixe, quel que soit le taux réel prélevé par
  CinetPay sur l'opération).
- Fichiers ajoutés :
  - `api/_lib/cinetpay.js` — appels API CinetPay (init + vérification) + calcul
    de la répartition.
  - `api/cinetpay/init-payment.js` — crée la transaction CinetPay, pour une
    réservation calendrier (avec `manageToken`) ou un pack simple.
  - `api/cinetpay/webhook.js` — reçoit la notification CinetPay, revérifie le
    statut, met à jour la réservation Supabase si applicable, envoie les
    emails avec la répartition.
- Fichiers modifiés :
  - `src/components/ui/PaymentCTA.jsx` — redirige vers CinetPay au lieu du
    lien Wave statique + bouton déclaratif.
  - `src/pages/Reserver/Reserver.jsx` — même logique pour le flux calendrier ;
    gère aussi le retour après redirection CinetPay (l'état local du stepper
    étant perdu, la réservation est re-récupérée via son `manage_token`).
  - `src/pages/CreerPack/steps/StepContact.jsx` — écran de confirmation au
    retour de CinetPay.
  - `api/_lib/sendConfirmationEmail.js` — accepte désormais `commissionSplit`
    et `transactionId` pour enrichir l'email owner.

### Le squelette Wave Business API (`api/wave/*`) reste en place
Ces fichiers étaient un pari sur un accès Wave Business qui n'est pas encore
obtenu — ils restent inertes tant que `WAVE_API_KEY` n'est pas définie. Rien
ne les appelle plus depuis le frontend : **CinetPay Collect est désormais le
chemin de paiement réellement utilisé**, car il fonctionne dès maintenant avec
un compte marchand CinetPay classique, sans validation d'accès Wave Business
à attendre. Si l'accès Wave Business est obtenu un jour, ces fichiers peuvent
servir de point de départ pour basculer vers un paiement Wave natif sans passer
par un agrégateur (et donc sans les 2% de frais CinetPay).

## À faire avant mise en ligne

### 1. Compte marchand CinetPay
1. Créer un compte sur https://cinetpay.com et activer le module **Collect**
   (celui qui donne accès à l'API, pas le simple "Payment Link").
2. Dans le tableau de bord CinetPay → Intégration, récupérer :
   - la **clé API** (`apikey`)
   - l'**identifiant de site** (`site_id`)
3. Ces identifiants sont valables pour tous les opérateurs (Wave, Orange, MTN,
   Moov) — l'app restreint l'affichage au canal `WALLET` pour privilégier Wave,
   mais CinetPay ne permet pas de forcer un unique opérateur côté API.
4. Configurer l'URL de notification (notify URL) du site sur
   `https://<ton-domaine>/api/cinetpay/webhook` si le dashboard CinetPay le
   demande en plus du `notify_url` déjà envoyé automatiquement à chaque
   transaction par le code.

### 2. Supabase (inchangé)
Exécuter `supabase/schema.sql` dans l'éditeur SQL du projet Supabase, puis
récupérer `SUPABASE_URL` et la clé `service_role` (Project Settings > API).

### 3. Resend (email) — inchangé
1. Compte sur https://resend.com (gratuit jusqu'à 3000 emails/mois).
2. Clé API dans **API Keys**.
3. Adresse d'envoi `onboarding@resend.dev` pour démarrer sans configuration DNS,
   puis domaine vérifié une fois prêt.

### 4. Variables d'environnement sur Vercel
Voir `.env.example` pour la liste complète et les commentaires — en résumé :
`RESEND_API_KEY`, `NOTIFY_EMAIL`, `FROM_EMAIL`, `SUPABASE_URL`,
`SUPABASE_SERVICE_ROLE_KEY`, `SITE_URL`, `CINETPAY_APIKEY`, `CINETPAY_SITE_ID`,
`PLATFORM_COMMISSION_RATE`.

### 5. Modèle de commission
Le studio reçoit toujours **90% du montant affiché au client** (configurable
via `PLATFORM_COMMISSION_RATE`), quel que soit le taux réel prélevé par
CinetPay selon l'opérateur. La plateforme absorbe les frais CinetPay sur sa
propre part — pas de calcul variable à gérer ni à justifier au studio, un seul
taux fixe. La traçabilité repose sur la référence de transaction CinetPay
(visible dans l'email envoyé au studio et dans le tableau de bord CinetPay),
en plus de la ligne `payment_reference` désormais enregistrée sur chaque
réservation Supabase confirmée.

### 6. Déploiement
Le projet est un Vite + React classique avec un dossier `api/` — Vercel détecte
automatiquement le dossier `api/` et déploie chaque fichier comme fonction
serverless, aucune config supplémentaire nécessaire.
