const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../db');
const { requireAuth, requireAdmin, optionalAuth } = require('../middleware/auth');
const { isStillPremium } = require('../utils');

const router = express.Router();

function parseTitle(row) {
  if (!row) return row;
  return { ...row, genres: JSON.parse(row.genres || '[]'), premium_exclusive: !!row.premium_exclusive };
}

/* ===================== TITRES (catalogue) ===================== */

router.get('/titles', (req, res) => {
  const { type, q, sort, limit } = req.query;
  let rows = db.prepare('SELECT * FROM titles').all().map(parseTitle);

  if (type && type !== 'all') rows = rows.filter((t) => t.type === type);
  if (q) {
    const needle = String(q).toLowerCase();
    rows = rows.filter(
      (t) => t.title_en.toLowerCase().includes(needle) || t.title_fr.toLowerCase().includes(needle)
    );
  }
  if (sort === '-popularity') rows = rows.sort((a, b) => b.popularity - a.popularity);

  const max = limit ? parseInt(limit, 10) : rows.length;
  res.json({ data: rows.slice(0, max) });
});

router.get('/titles/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM titles WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Titre introuvable.' });
  res.json(parseTitle(row));
});

router.post('/titles', requireAdmin, (req, res) => {
  const b = req.body;
  const id = 't_' + uuidv4();
  db.prepare(
    `INSERT INTO titles (id, title_en, title_fr, synopsis_en, synopsis_fr, poster_url, backdrop_url, studio,
       rating, release_date, genres, type, status, premium_exclusive, trailer_id, affiliate_url,
       affiliate_platform, popularity, partner_id)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
  ).run(
    id,
    b.title_en || '',
    b.title_fr || '',
    b.synopsis_en || '',
    b.synopsis_fr || '',
    b.poster_url || '',
    b.backdrop_url || b.poster_url || '',
    b.studio || '',
    b.rating || 0,
    b.release_date || new Date().toISOString(),
    JSON.stringify(b.genres || []),
    b.type || 'film',
    b.status || 'publié',
    b.premium_exclusive ? 1 : 0,
    b.trailer_id || '',
    b.affiliate_url || '',
    b.affiliate_platform || '',
    b.popularity || 0,
    b.partner_id || ''
  );
  res.status(201).json(parseTitle(db.prepare('SELECT * FROM titles WHERE id = ?').get(id)));
});

router.delete('/titles/:id', requireAdmin, (req, res) => {
  db.prepare('DELETE FROM titles WHERE id = ?').run(req.params.id);
  res.json({ deleted: true });
});

/* ===================== AVIS / CRITIQUES ===================== */

router.get('/reviews', optionalAuth, (req, res) => {
  const { title_id } = req.query;
  let rows = db.prepare('SELECT * FROM reviews WHERE approved = 1').all();
  if (title_id) rows = rows.filter((r) => r.title_id === title_id);

  const premium = isStillPremium(req.user);
  // Le contenu des critiques réservées Premium n'est jamais envoyé
  // en clair à un utilisateur non-Premium, même via l'API brute.
  rows = rows.map((r) => {
    if (r.premium_only && !premium) {
      return { ...r, comment: null, locked: true };
    }
    return { ...r, locked: false };
  });

  res.json({ data: rows });
});

router.post('/reviews', requireAdmin, (req, res) => {
  const b = req.body;
  const id = 'rv_' + uuidv4();
  db.prepare(
    `INSERT INTO reviews (id, title_id, title_name, author_name, rating, comment, approved, premium_only)
     VALUES (?,?,?,?,?,?,?,?)`
  ).run(id, b.title_id, b.title_name || '', b.author_name || 'Rédaction CineUS', b.rating || 5, b.comment, b.approved === false ? 0 : 1, b.premium_only ? 1 : 0);
  res.status(201).json(db.prepare('SELECT * FROM reviews WHERE id = ?').get(id));
});

router.delete('/reviews/:id', requireAdmin, (req, res) => {
  db.prepare('DELETE FROM reviews WHERE id = ?').run(req.params.id);
  res.json({ deleted: true });
});

/* ===================== WATCHLIST (liste perso) ===================== */

router.get('/watchlist', requireAuth, (req, res) => {
  const rows = db.prepare('SELECT * FROM watchlist WHERE user_id = ? ORDER BY created_at DESC').all(req.user.id);
  res.json({ data: rows });
});

router.post('/watchlist', requireAuth, (req, res) => {
  const { title_id, title_name, poster_url } = req.body;
  if (!title_id) return res.status(400).json({ error: 'title_id requis.' });
  const id = 'wl_' + uuidv4();
  try {
    db.prepare(
      `INSERT INTO watchlist (id, user_id, title_id, title_name, poster_url) VALUES (?,?,?,?,?)`
    ).run(id, req.user.id, title_id, title_name || '', poster_url || '');
  } catch (e) {
    if (String(e.message).includes('UNIQUE')) {
      return res.status(200).json({ alreadyAdded: true });
    }
    throw e;
  }
  res.status(201).json(db.prepare('SELECT * FROM watchlist WHERE id = ?').get(id));
});

/* ===================== CONTACT ===================== */

router.post('/contact', (req, res) => {
  const { name, email, subject, message } = req.body;
  if (!name || !email || !message) return res.status(400).json({ error: 'name, email et message sont requis.' });
  const id = 'msg_' + uuidv4();
  db.prepare(
    `INSERT INTO contact_messages (id, name, email, subject, message, status) VALUES (?,?,?,?,?,'nouveau')`
  ).run(id, name, email, subject || '', message);
  res.status(201).json({ id });
});

/* ===================== NEWSLETTER ===================== */

router.post('/newsletter', (req, res) => {
  const { email, lang } = req.body;
  if (!email) return res.status(400).json({ error: 'email requis.' });
  const id = 'nl_' + uuidv4();
  try {
    db.prepare('INSERT INTO newsletter (id, email, lang) VALUES (?,?,?)').run(id, email, lang || 'fr');
  } catch (e) {
    if (String(e.message).includes('UNIQUE')) return res.json({ alreadySubscribed: true });
    throw e;
  }
  res.status(201).json({ id });
});

/* ===================== QUIZ ===================== */

router.get('/quiz-questions', (req, res) => {
  const rows = db.prepare('SELECT * FROM quiz_questions').all();
  res.json({ data: rows });
});

router.post('/quiz-questions', requireAdmin, (req, res) => {
  const b = req.body;
  const id = 'qz_' + uuidv4();
  db.prepare(
    `INSERT INTO quiz_questions (id, question_fr, question_en, option_a, option_b, option_c, option_d, correct)
     VALUES (?,?,?,?,?,?,?,?)`
  ).run(id, b.question_fr, b.question_en, b.option_a, b.option_b, b.option_c, b.option_d, b.correct);
  res.status(201).json(db.prepare('SELECT * FROM quiz_questions WHERE id = ?').get(id));
});

/* ===================== PARTENAIRES & COMMISSIONS (admin) ===================== */

router.get('/partners', requireAdmin, (req, res) => {
  res.json({ data: db.prepare('SELECT * FROM partners ORDER BY created_at DESC').all() });
});

router.post('/partners', requireAdmin, (req, res) => {
  const b = req.body;
  const id = 'pt_' + uuidv4();
  db.prepare(
    `INSERT INTO partners (id, name, type, commission_rate, contact_email, contact_phone, status)
     VALUES (?,?,?,?,?,?,?)`
  ).run(id, b.name, b.type || '', b.commission_rate ?? 5, b.contact_email || '', b.contact_phone || '', b.status || 'actif');
  res.status(201).json(db.prepare('SELECT * FROM partners WHERE id = ?').get(id));
});

router.patch('/commission-ledger/:id/mark-paid', requireAdmin, (req, res) => {
  const { bank_ref } = req.body;
  const entry = db.prepare('SELECT * FROM commission_ledger WHERE id = ?').get(req.params.id);
  if (!entry) return res.status(404).json({ error: 'Ligne de commission introuvable.' });
  if (entry.status === 'payé') return res.json({ alreadyPaid: true });

  const tx = db.transaction(() => {
    db.prepare(`UPDATE commission_ledger SET status = 'payé', bank_ref = ? WHERE id = ?`).run(
      bank_ref || '',
      entry.id
    );
    db.prepare('UPDATE partners SET total_paid = total_paid + ? WHERE id = ?').run(
      entry.amount_due,
      entry.partner_id
    );
  });
  tx();

  res.json({ updated: true });
});

module.exports = router;
