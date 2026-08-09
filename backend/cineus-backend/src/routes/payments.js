const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../db');
const { getPlan, listPlans } = require('../plans');
const { getActiveProvider } = require('../providers');
const { requireAuth } = require('../middleware/auth');
const { publicUser } = require('../utils');

const router = express.Router();

function addHours(date, hours) {
  return new Date(date.getTime() + hours * 3600 * 1000);
}

function activatePlanForUser(userId, plan) {
  const now = new Date();
  const until = addHours(now, plan.durationHours);
  db.prepare(
    `UPDATE users SET is_premium = 1, premium_plan = ?, premium_since = ?, premium_until = ?,
       trial_used = CASE WHEN ? = 'essai_gratuit' THEN 1 ELSE trial_used END
     WHERE id = ?`
  ).run(plan.id, now.toISOString(), until.toISOString(), plan.id, userId);
}

/**
 * Répartit une commission (par défaut 5%) du montant payé entre les
 * partenaires actifs. Appelé uniquement côté serveur, après confirmation
 * réelle du paiement par le webhook — jamais depuis le client, pour
 * qu'un utilisateur ne puisse jamais fabriquer de fausses commissions.
 */
function distributeCommission(tx, commissionRate = 0.05) {
  const partners = db.prepare("SELECT * FROM partners WHERE status = 'actif'").all();
  if (partners.length === 0) return;

  const commissionTotal = Math.round(tx.amount * commissionRate);
  const perPartner = Math.round(commissionTotal / partners.length);
  const period = new Date().toISOString().slice(0, 7);

  const insert = db.transaction(() => {
    for (const p of partners) {
      const ledgerId = 'cl_' + uuidv4();
      db.prepare(
        `INSERT INTO commission_ledger (id, partner_id, partner_name, payment_id, period, amount_due, status)
         VALUES (?,?,?,?,?,?, 'en_attente')`
      ).run(ledgerId, p.id, p.name, tx.id, period, perPartner);
      db.prepare('UPDATE partners SET total_earned = total_earned + ? WHERE id = ?').run(perPartner, p.id);
    }
  });
  insert();
}

// Liste publique des offres (utilisée par la page premium.html du frontend)
router.get('/plans', (req, res) => {
  res.json({ plans: listPlans() });
});

// Démarre un paiement (ou active directement l'essai gratuit, qui est sans paiement)
router.post('/checkout', requireAuth, async (req, res, next) => {
  try {
    const { plan_id } = req.body;
    const plan = getPlan(plan_id);
    const user = req.user;

    if (!plan.requiresPayment) {
      // Cas de l'essai gratuit : pas de paiement, mais limité à une fois par compte
      if (plan.oncePerAccount && user.trial_used) {
        return res.status(409).json({ error: 'Essai gratuit déjà utilisé sur ce compte.' });
      }
      activatePlanForUser(user.id, plan);
      const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id);
      return res.json({ requiresPayment: false, activated: true, user: publicUser(updated) });
    }

    const transactionId = uuidv4();
    db.prepare(
      `INSERT INTO transactions (id, user_id, plan_id, amount, currency, provider, status)
       VALUES (?, ?, ?, ?, ?, ?, 'pending')`
    ).run(transactionId, user.id, plan.id, plan.price, plan.currency, getActiveProvider().name);

    const provider = getActiveProvider();
    const notifyUrl = `${process.env.PUBLIC_BACKEND_URL}/api/webhook/${provider.name}`;
    const returnUrl = `${process.env.PUBLIC_FRONTEND_URL}/profile.html?payment=return&tx=${transactionId}`;

    const { paymentUrl } = await provider.createPayment({
      transactionId,
      amount: plan.price,
      currency: plan.currency,
      plan,
      user,
      notifyUrl,
      returnUrl,
    });

    db.prepare('UPDATE transactions SET payment_url = ? WHERE id = ?').run(paymentUrl, transactionId);

    res.json({ requiresPayment: true, paymentUrl, transactionId });
  } catch (e) {
    next(e);
  }
});

// Permet au frontend de vérifier l'état d'une transaction après retour de paiement
router.get('/status/:transactionId', requireAuth, (req, res) => {
  const tx = db
    .prepare('SELECT * FROM transactions WHERE id = ? AND user_id = ?')
    .get(req.params.transactionId, req.user.id);
  if (!tx) return res.status(404).json({ error: 'Transaction introuvable.' });
  res.json({ transaction: tx });
});

router.get('/history', requireAuth, (req, res) => {
  const rows = db
    .prepare('SELECT * FROM transactions WHERE user_id = ? ORDER BY created_at DESC')
    .all(req.user.id);
  res.json({ transactions: rows });
});

module.exports = { router, activatePlanForUser, distributeCommission };
