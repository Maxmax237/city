const express = require('express');
const db = require('../db');
const { getPlan } = require('../plans');
const { providers } = require('../providers');
const { activatePlanForUser, distributeCommission } = require('./payments');

const router = express.Router();

/**
 * Endpoint appelé par le prestataire de paiement (notify_url), jamais
 * par le navigateur du client. On ne fait confiance à aucune donnée du
 * corps de la requête sans l'avoir revérifiée via l'API du provider
 * (voir verifyWebhook dans chaque fichier providers/*.js).
 *
 * Route : POST /api/webhook/:provider   (ex: /api/webhook/cinetpay)
 */
router.post('/:provider', express.urlencoded({ extended: true }), async (req, res) => {
  const providerName = req.params.provider;
  const provider = providers[providerName];

  if (!provider) {
    return res.status(404).json({ error: `Provider inconnu: ${providerName}` });
  }

  try {
    const result = await provider.verifyWebhook(req);
    const tx = db.prepare('SELECT * FROM transactions WHERE id = ?').get(result.providerTransactionId);

    if (!tx) {
      console.warn(`Webhook ${providerName}: transaction locale introuvable pour`, result.providerTransactionId);
      return res.status(200).json({ received: true, matched: false });
    }

    if (tx.status === 'confirmed') {
      // Déjà traité (le provider peut renvoyer plusieurs fois la même notification)
      return res.status(200).json({ received: true, alreadyProcessed: true });
    }

    db.prepare(
      `UPDATE transactions SET status = ?, provider_transaction_id = ?, raw_webhook_payload = ?, confirmed_at = ?
       WHERE id = ?`
    ).run(
      result.status,
      result.providerTransactionId,
      JSON.stringify(result.raw || {}),
      result.status === 'confirmed' ? new Date().toISOString() : null,
      tx.id
    );

    if (result.status === 'confirmed') {
      const plan = getPlan(tx.plan_id);
      activatePlanForUser(tx.user_id, plan);
      distributeCommission(tx);
    }

    // Toujours répondre 200 pour que le prestataire n'insiste pas indéfiniment,
    // même si le paiement est refusé (on a bien pris en compte l'échec).
    res.status(200).json({ received: true, status: result.status });
  } catch (e) {
    console.error('Erreur webhook', providerName, e);
    // On répond 500 uniquement en cas d'erreur technique réelle, pour que
    // le prestataire retente la notification plus tard.
    res.status(500).json({ error: 'Erreur de traitement du webhook.' });
  }
});

module.exports = router;
