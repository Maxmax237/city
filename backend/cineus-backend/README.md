# CineUS Premium — Backend de paiement

Backend Node.js/Express complet et testé pour gérer :

- l'authentification (inscription/connexion, JWT)
- les 5 offres : **essai gratuit** (24h), **journalier**, **hebdomadaire**, **mensuel**, **annuel**
- l'initialisation d'un paiement (carte, Orange Money, MTN Mobile Money, Moov Money)
- le **webhook de confirmation** (vérifié côté serveur, jamais fait confiance au client)
- l'expiration automatique des abonnements
- deux prestataires prêts à l'emploi : **CinetPay** (recommandé, large couverture Afrique) et **Monetbil**

Aucun numéro de carte, de compte ou de Mobile Money n'est stocké dans le code. Ces informations se configurent uniquement dans le tableau de bord de ton prestataire de paiement.

## 1. Installation

```bash
cd cineus-backend
npm install
cp .env.example .env
```

Ouvre `.env` et remplis :

| Variable | Description |
|---|---|
| `PUBLIC_BACKEND_URL` | URL publique de ce backend une fois déployé (ex: `https://api.cineus.com`) |
| `PUBLIC_FRONTEND_URL` | URL de ton site (ex: `https://cineus.com`) |
| `JWT_SECRET` | Chaîne longue et aléatoire (ex: générée avec `openssl rand -hex 32`) |
| `PAYMENT_PROVIDER` | `cinetpay` ou `monetbil` |
| `CINETPAY_API_KEY`, `CINETPAY_SITE_ID` | Depuis ton tableau de bord CinetPay |
| `MONETBIL_SERVICE_KEY` | Depuis ton tableau de bord Monetbil ("Mes Services") |

## 2. Lancer en local

```bash
npm run dev
```

Le serveur démarre sur `http://localhost:4000`. Une base SQLite (`data/cineus.sqlite`) est créée automatiquement au premier lancement — aucune installation de base de données séparée n'est nécessaire pour démarrer. Tu peux migrer vers PostgreSQL plus tard si le volume grandit (voir section 6).

## 3. Endpoints disponibles

| Méthode | Route | Description |
|---|---|---|
| POST | `/api/auth/register` | Création de compte |
| POST | `/api/auth/login` | Connexion, renvoie un `token` JWT |
| GET | `/api/auth/me` | Profil de l'utilisateur connecté |
| GET | `/api/payments/plans` | Liste des offres (prix, durée, limites) |
| POST | `/api/payments/checkout` | Démarre un paiement (`{ "plan_id": "mensuel" }`) — active directement si `essai_gratuit` |
| GET | `/api/payments/status/:transactionId` | Vérifie l'état d'une transaction |
| GET | `/api/payments/history` | Historique des transactions de l'utilisateur |
| POST | `/api/webhook/cinetpay` | Reçoit les notifications CinetPay (à donner au provider, pas au frontend) |
| POST | `/api/webhook/monetbil` | Reçoit les notifications Monetbil |
| GET | `/health` | Contrôle de santé |

Toutes les routes `/api/payments/*` (sauf `/plans`) et `/api/auth/me` demandent l'en-tête :
`Authorization: Bearer <token>`

## 4. Comment ça se relie à ton frontend existant (`film2`)

Ton frontend actuel stocke l'utilisateur dans `localStorage` (`cineus_user`) et simule tout côté client — c'est ce que le README du projet appelait "niveau démo". Pour brancher ce backend :

1. **`signup.html` / `login.html`** : remplace l'écriture directe dans `localStorage` par un appel à `POST /api/auth/register` ou `/api/auth/login`, puis stocke le `token` reçu (et éventuellement l'objet `user` renvoyé, pour l'affichage).
2. **`premium.html`** : le bouton "Payer" (ou "Essai gratuit") appelle `POST /api/payments/checkout` avec le `plan_id` choisi.
   - Si `requiresPayment: false` → le compte est déjà Premium, redirige vers `profile.html`.
   - Si `requiresPayment: true` → redirige le navigateur vers `paymentUrl` renvoyé par l'API.
3. **Page de retour** (`profile.html?payment=return&tx=...`) : au chargement, appelle `GET /api/payments/status/:transactionId` pour afficher "en attente de confirmation" tant que `status` n'est pas `confirmed` (le webhook peut arriver quelques secondes après le retour du client).
4. **`profile.html`** : au chargement, appelle `GET /api/auth/me` pour connaître le vrai statut Premium (`is_premium`, `premium_plan`, `premium_until`) au lieu de lire `localStorage`.

Chaque appel API doit inclure l'en-tête `Authorization: Bearer <token>` (token stocké après login/register).

## 5. Déploiement

Ce backend est un service Node.js classique — il fonctionne sur n'importe quel hébergeur qui supporte Node 18+ (Railway, Render, Fly.io, un VPS, etc.).

Étapes générales :

1. Déploie le dossier `cineus-backend` sur l'hébergeur choisi.
2. Configure les variables d'environnement du `.env` directement dans les paramètres de l'hébergeur (jamais dans le code source).
3. Renseigne `PUBLIC_BACKEND_URL` avec l'URL réelle une fois déployé — c'est cette URL qui sera envoyée au prestataire comme `notify_url`.
4. Dans ton tableau de bord CinetPay ou Monetbil, indique cette URL de notification si le prestataire le demande en plus du `notify_url` envoyé à chaque transaction.
5. Passe `PAYMENT_PROVIDER` en production seulement après avoir testé en mode sandbox/test fourni par le prestataire.

## 6. Ce qui reste volontairement hors du périmètre "prêt à l'emploi"

- **Renouvellement automatique récurrent mondial** : ce backend gère des accès à durée fixe (24h, 7j, 30j, 365j) qu'il faut repayer à l'échéance. Un vrai prélèvement récurrent (abonnement carte "auto-renew") demande un contrat spécifique avec le prestataire (mandat de prélèvement) — non disponible nativement en Afrique via Mobile Money, et variable selon le prestataire pour la carte.
- **Montée en charge** : SQLite convient très bien pour démarrer et valider ton offre. Au-delà de quelques milliers d'utilisateurs actifs, migre vers PostgreSQL (le code de `src/db/index.js` est le seul fichier à adapter).
- **Respect de la limite quotidienne (`dailyLimit`)** des plans journalier/hebdomadaire au niveau du catalogue/critiques : ce backend expose la valeur dans `/api/payments/plans`, mais l'application du comptage (ex: "5 fiches consultées aujourd'hui") doit être ajoutée dans les routes de ton API de contenu, qui n'existent pas encore dans ce dépôt.
- **Emails de confirmation** (reçu de paiement, rappel d'expiration) : non inclus, à ajouter avec un service comme Resend, Mailgun, ou SMTP classique.

## 7. Sécurité — rappels essentiels

- Le fichier `.env` ne doit **jamais** être commité (déjà exclu via `.gitignore`).
- Le webhook revérifie systématiquement le statut auprès du prestataire (`verifyWebhook`) au lieu de faire confiance au corps de la requête reçue — c'est la seule façon fiable d'éviter qu'un client falsifie une confirmation de paiement.
- Ne mets jamais un numéro de carte, de compte bancaire, ou un numéro Mobile Money destinataire dans le code : ces informations restent uniquement dans le tableau de bord du prestataire, qui te reverse les fonds selon ses propres délais.
