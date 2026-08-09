# 🎬 CineUS Premium — Frontend

Site professionnel d'actualité, de critiques et de découverte de films & séries **américains**, bilingue **Français / Anglais**, avec offre Premium payante et espace administrateur privé.

> ⚠️ **Positionnement légal** : CineUS Premium n'héberge, ne diffuse et ne propose au téléchargement **aucun contenu vidéo protégé**. Le site propose des bandes-annonces officielles (YouTube), des fiches, des critiques originales, et redirige vers les plateformes légales de streaming. C'est un modèle 100% légal, basé sur l'abonnement Premium et l'affiliation.

Ce dossier est le **frontend uniquement** (HTML/CSS/JS statique). Il ne fonctionne pas seul : il a besoin du backend fourni séparément dans `cineus-backend/`, qui gère les comptes, les paiements et tout le contenu (catalogue, critiques, quiz, messages, newsletter).

---

## 🔌 Avant de commencer : connecter le backend

Ouvre `js/config.js` et vérifie/adapte cette ligne :

```js
const API_BASE = window.CINEUS_API_BASE || 'http://localhost:4000';
```

- En local, si tu lances le backend avec `npm run dev` (port 4000 par défaut), aucune modification n'est nécessaire.
- En production, remplace l'URL par celle de ton backend déployé (ex: `https://api.cineus.com`).

Sans backend démarré et accessible à cette URL, **aucune page ne fonctionnera** : le catalogue restera vide, l'inscription/connexion échouera, etc. C'est un comportement volontaire — le site n'affiche jamais de fausses données ni de faux paiements.

---

## ✅ Fonctionnalités

### Public
- **Page d'accueil** : hero dynamique (rotation auto), tendances, prochaines sorties, séries, bandeau Premium, newsletter.
- **Catalogue** (`catalog.html`) : filtres par type (film/série), par genre, recherche texte, tri par popularité.
- **Fiche titre** (`title.html?id=...`) : bande-annonce YouTube intégrée, synopsis bilingue, note, badges (Premium/À venir), bouton d'affiliation vers la plateforme légale, section critiques (verrouillées côté **serveur**, pas seulement à l'affichage, si réservées Premium), ajout à la liste personnelle.
- **Compte utilisateur** : inscription (`signup.html`) et connexion (`login.html`) avec mot de passe hashé côté serveur (bcrypt) et session JWT ; profil (`profile.html`) avec liste de favoris et statut d'abonnement à jour en temps réel.
- **Offres Premium** (`premium.html`) : **essai gratuit 24h**, **journalier**, **hebdomadaire**, **mensuel**, **annuel** — chargées dynamiquement depuis le backend (prix, durée et limites y sont définis une seule fois, voir `cineus-backend/src/plans.js`). Paiement par Mobile Money (MTN, Orange, Moov...) ou carte bancaire, via redirection vers la page sécurisée du prestataire configuré (CinetPay ou Monetbil). L'activation Premium est déclenchée uniquement par une confirmation serveur-à-serveur (webhook), jamais par le navigateur du client.
- **Quiz Ciné US** (`quiz.html`) : quiz interactif à questions chargées depuis le backend.
- **Communauté & Avis** (`community.html`) : critiques éditoriales, dont certaines réservées aux membres Premium (contenu réellement absent de la réponse API pour un non-abonné, pas juste masqué en CSS).
- **Contact** (`contact.html`) : formulaire enregistré côté serveur + coordonnées directes.
- **Pages légales** : mentions légales, politique de confidentialité, CGV/abonnements, cookies.
- **Site 100% bilingue** FR/EN avec bouton de bascule persistant (localStorage).

### Espace Administrateur (privé, non indexé, non visible dans les menus)
- **Accès** : se fait via la page de connexion publique (`login.html`). Si l'identifiant saisi correspond au nom d'utilisateur admin configuré côté serveur, une tentative de connexion admin est faite auprès du backend (`POST /api/admin/login`) ; en cas de succès, redirection vers `admin-dashboard.html`. **Aucun mot de passe ni hash n'est stocké ou vérifié côté client** — tout est validé par le backend. Aucun lien vers cette page n'existe nulle part dans le site, et elle est exclue du référencement (`robots.txt` + `noindex`).
- **Vue d'ensemble** : nombre d'utilisateurs, membres Premium/Gratuits, revenus confirmés, graphiques.
- **Utilisateurs** : liste complète avec recherche, statut, plan d'abonnement.
- **Paiements** : historique complet de toutes les transactions (en attente, confirmées, échouées).
- **Commissions partenaires** : à chaque paiement **confirmé par webhook**, une commission est calculée et répartie automatiquement côté serveur entre les partenaires actifs. L'administrateur peut marquer chaque ligne comme "payée" avec une référence de virement, une fois le virement réel effectué manuellement.
- **Catalogue** : ajout/suppression de films et séries directement depuis l'interface.
- **Critiques** : publication et suppression de critiques éditoriales, avec option "réservée Premium".
- **Messages & Newsletter** : consultation des messages de contact et des abonnés newsletter.

---

## 🔐 Ce qui a changé par rapport à une démo "tout côté client"

Cette version corrige les points qui ne doivent jamais exister dans un site en production :

- **Aucun secret dans le code source** : ni clé API de paiement, ni hash de mot de passe admin, ni numéro de carte/compte. Tout ce qui est sensible vit uniquement dans les variables d'environnement du backend.
- **Le paiement n'active plus rien depuis le navigateur.** L'ancien code appelait directement l'API du prestataire depuis le JS de la page et marquait l'utilisateur "Premium" côté client dès la réponse — n'importe qui pouvait falsifier cette réponse avec les outils de développement. Désormais, seul le backend, après avoir revérifié le paiement auprès du prestataire via webhook, active l'abonnement.
- **Les critiques réservées Premium ne sont plus envoyées en clair aux non-abonnés.** Avant, le texte était présent dans la réponse API et seulement masqué visuellement — inspectable en un clic. Le serveur ne renvoie plus le texte du tout si l'utilisateur n'est pas Premium.
- **Le compte administrateur n'est plus vérifiable en lisant le JavaScript de la page.** Le nom d'utilisateur et le hash du mot de passe étaient auparavant visibles dans `login.html`.

---

## 🚀 Déploiement

Ce frontend est un site 100% statique : n'importe quel hébergeur de fichiers statiques convient (Netlify, Vercel, GitHub Pages, un simple serveur nginx...).

1. Déploie le backend en premier (voir `cineus-backend/README.md`) et note son URL publique.
2. Mets à jour `js/config.js` avec cette URL.
3. Déploie ce dossier tel quel.

## 🔭 Limites connues et suite possible

- Le renouvellement d'abonnement n'est pas automatique/récurrent (voir `cineus-backend/README.md`, section 6) : chaque offre est une durée fixe à renouveler manuellement.
- Le quota quotidien des offres journalière/hebdomadaire (`dailyLimit`) est renvoyé par l'API mais n'est pas encore appliqué pour bloquer l'accès aux fiches/critiques une fois la limite atteinte.
- Pas d'envoi d'email (confirmation de compte, reçu de paiement) — à ajouter côté backend si besoin.
