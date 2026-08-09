const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const { requireAdmin } = require('../middleware/auth');
const { publicUser } = require('../utils');

const router = express.Router();

/**
 * Connexion administrateur. Volontairement séparée des comptes
 * utilisateurs normaux (table users) : un seul compte admin, défini
 * par variables d'environnement, jamais stocké ni exposé côté client.
 *
 * ADMIN_USERNAME : identifiant en clair (ex: "strange")
 * ADMIN_PASSWORD_HASH : hash bcrypt du mot de passe (généré avec
 *   `npm run hash-password -- "monMotDePasse"`), jamais le mot de
 *   passe en clair.
 */
router.post('/login', async (req, res, next) => {
  try {
    const { username, password } = req.body;
    const expectedUsername = process.env.ADMIN_USERNAME || '';
    const hash = process.env.ADMIN_PASSWORD_HASH || '';

    if (!expectedUsername || !hash) {
      return res.status(500).json({
        error: "Compte administrateur non configuré côté serveur (ADMIN_USERNAME / ADMIN_PASSWORD_HASH manquants dans .env).",
      });
    }

    if ((username || '').toLowerCase() !== expectedUsername.toLowerCase()) {
      return res.status(401).json({ error: 'Identifiants invalides.' });
    }
    const ok = await bcrypt.compare(password || '', hash);
    if (!ok) return res.status(401).json({ error: 'Identifiants invalides.' });

    const token = jwt.sign({ sub: expectedUsername, role: 'admin' }, process.env.JWT_SECRET, {
      expiresIn: '12h',
    });
    res.json({ token });
  } catch (e) {
    next(e);
  }
});

/**
 * Vue d'ensemble complète pour le tableau de bord admin, en un seul
 * appel (au lieu de 7 requêtes séparées côté client comme dans la
 * version démo). Chaque bloc reste volontairement simple et lisible.
 */
router.get('/overview', requireAdmin, (req, res) => {
  const users = db.prepare('SELECT * FROM users ORDER BY created_at DESC').all().map(publicUser);

  const transactions = db
    .prepare(
      `SELECT t.*, u.name as user_name, u.email as user_email
       FROM transactions t LEFT JOIN users u ON u.id = t.user_id
       ORDER BY t.created_at DESC`
    )
    .all();

  const partners = db.prepare('SELECT * FROM partners ORDER BY created_at DESC').all();
  const commissionLedger = db.prepare('SELECT * FROM commission_ledger ORDER BY created_at DESC').all();
  const titles = db.prepare('SELECT * FROM titles ORDER BY created_at DESC').all().map((t) => ({
    ...t,
    genres: JSON.parse(t.genres || '[]'),
    premium_exclusive: !!t.premium_exclusive,
  }));
  const contactMessages = db.prepare('SELECT * FROM contact_messages ORDER BY created_at DESC').all();
  const newsletter = db.prepare('SELECT * FROM newsletter ORDER BY created_at DESC').all();
  const reviews = db.prepare('SELECT * FROM reviews ORDER BY created_at DESC').all();

  res.json({ users, transactions, partners, commissionLedger, titles, contactMessages, newsletter, reviews });
});

module.exports = router;
