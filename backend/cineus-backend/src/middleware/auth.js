const jwt = require('jsonwebtoken');
const db = require('../db');

function decodeBearer(req) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return null;
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (_e) {
    return null;
  }
}

/** Exige un utilisateur connecté (compte normal). */
function requireAuth(req, res, next) {
  const payload = decodeBearer(req);
  if (!payload || payload.role === 'admin') {
    return res.status(401).json({ error: 'Non authentifié.' });
  }
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(payload.sub);
  if (!user) return res.status(401).json({ error: 'Utilisateur introuvable.' });
  req.user = user;
  next();
}

/** Exige le token admin (obtenu via POST /api/admin/login). */
function requireAdmin(req, res, next) {
  const payload = decodeBearer(req);
  if (!payload || payload.role !== 'admin') {
    return res.status(401).json({ error: 'Accès administrateur requis.' });
  }
  req.admin = { username: payload.sub };
  next();
}

/**
 * Ne bloque jamais la requête, mais attache req.user si un token
 * utilisateur valide est présent. Utile pour les routes publiques dont
 * le contenu varie selon le statut Premium (ex: critiques exclusives).
 */
function optionalAuth(req, res, next) {
  const payload = decodeBearer(req);
  if (payload && payload.role !== 'admin') {
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(payload.sub);
    if (user) req.user = user;
  }
  next();
}

module.exports = { requireAuth, requireAdmin, optionalAuth };
