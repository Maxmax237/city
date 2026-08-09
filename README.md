# CineUS Premium — Projet complet (frontend + backend)

Ce zip contient le site fusionné et connecté de bout en bout :

```
frontend/            → site statique (HTML/CSS/JS), à héberger tel quel
backend/
  cineus-backend/     → API Node.js/Express (comptes, paiement, contenu)
```

## Démarrage rapide (en local)

**1. Backend**
```bash
cd backend/cineus-backend
npm install
cp .env.example .env
# édite .env : JWT_SECRET, ADMIN_USERNAME, et génère ADMIN_PASSWORD_HASH avec :
npm run hash-password -- "TonMotDePasseAdmin"
# colle le résultat dans .env, puis :
npm run seed     # ajoute un peu de contenu de démo (titres, quiz, partenaire)
npm run dev      # démarre le serveur sur http://localhost:4000
```

**2. Frontend**
Ouvre simplement `frontend/index.html` dans un navigateur, ou sers le dossier avec n'importe quel serveur statique :
```bash
cd frontend
python3 -m http.server 8080
```
`frontend/js/config.js` pointe par défaut vers `http://localhost:4000` — pas de configuration supplémentaire nécessaire en local.

## Ce qui a été corrigé lors de la fusion

Le frontend fourni au départ appelait une API générique (`tables/titles`, `tables/users`, etc.) qui n'existe sur aucun hébergeur standard — c'était un service propre à la plateforme de prototypage d'origine. Toutes les pages ont été reconnectées à un vrai backend :

- **Comptes et sessions** : mots de passe hashés (bcrypt) et sessions JWT, plus de hash SHA-256 calculé côté navigateur.
- **Paiement** : les 5 offres (essai gratuit, journalier, hebdomadaire, mensuel, annuel) sont servies par le backend ; l'activation Premium ne se déclenche plus jamais depuis le navigateur, uniquement après confirmation webhook vérifiée auprès du prestataire (CinetPay/Monetbil).
- **Espace admin** : le compte administrateur (identifiant + hash du mot de passe) n'est plus stocké dans le JavaScript de la page de connexion ; il est vérifié uniquement côté serveur.
- **Contenu** : catalogue, critiques, watchlist, quiz, messages de contact et newsletter sont maintenant de vraies tables en base de données (SQLite), avec les critiques réservées Premium réellement absentes de la réponse API pour un utilisateur non-abonné (pas seulement masquées visuellement).
- **Commissions partenaires** : calculées et enregistrées côté serveur au moment de la confirmation du paiement, plus par le navigateur du client.

Voir `frontend/README.md` et `backend/cineus-backend/README.md` pour le détail complet, y compris les limites connues et les étapes de déploiement en production.

## ⚠️ Rappel sécurité

Aucune donnée bancaire réelle (numéro de carte, de compte, ou de Mobile Money destinataire) n'est présente dans ce projet. Ces informations se configurent uniquement dans le tableau de bord de ton prestataire de paiement (CinetPay ou Monetbil), jamais dans le code.
