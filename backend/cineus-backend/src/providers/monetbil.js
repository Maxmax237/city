const fetch = require('node-fetch');

/**
 * Crée un lien de paiement Monetbil.
 * Monetbil route automatiquement le client vers Orange Money, MTN Mobile
 * Money, Moov Money ou carte bancaire selon son opérateur/pays.
 */
async function createPayment({ transactionId, amount, currency, plan, user, notifyUrl, returnUrl }) {
  const serviceKey = process.env.MONETBIL_SERVICE_KEY;
  if (!serviceKey) {
    const err = new Error(
      "Configuration Monetbil manquante : renseigne MONETBIL_SERVICE_KEY dans .env avant d'accepter des paiements."
    );
    err.status = 500;
    throw err;
  }

  const params = new URLSearchParams({
    amount: String(amount),
    currency: currency || 'XAF',
    item_ref: plan.id,
    payment_ref: transactionId,
    user: user.id,
    first_name: (user.name || 'Client').split(' ')[0],
    last_name: (user.name || '').split(' ').slice(1).join(' ') || '-',
    email: user.email || '',
    phone: user.phone || '',
    phone_lock: 'false',
    locale: user.preferred_lang === 'en' ? 'en' : 'fr',
    return_url: returnUrl,
    notify_url: notifyUrl,
  });

  const res = await fetch(`https://api.monetbil.com/widget/v2.1/${serviceKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
  });
  const data = await res.json();

  if (!data.success || !data.payment_url) {
    const err = new Error(`Échec d'initialisation Monetbil: ${data.message || 'erreur inconnue'}`);
    err.status = 502;
    err.providerResponse = data;
    throw err;
  }

  return { paymentUrl: data.payment_url, providerRef: transactionId };
}

/**
 * Monetbil notifie le notify_url en POST avec les infos de transaction.
 * Comme pour tout provider, on NE FAIT PAS confiance au payload brut :
 * on revérifie le statut via l'API "checkPayment" de Monetbil avant
 * d'activer quoi que ce soit.
 *
 * ⚠️ Le nom exact du champ retourné par Monetbil dans le webhook
 * (paymentId / transaction_id selon les versions) peut varier — vérifie
 * dans ton tableau de bord Monetbil > Documentation > Notifications
 * de paiement au moment de l'intégration finale, et ajuste la ligne
 * ci-dessous si besoin.
 */
async function verifyWebhook(req) {
  const paymentId =
    req.body?.paymentId || req.body?.transaction_id || req.body?.payment_ref;

  if (!paymentId) {
    const err = new Error('Webhook Monetbil reçu sans identifiant de paiement.');
    err.status = 400;
    throw err;
  }

  const res = await fetch('https://api.monetbil.com/payment/v1/checkPayment', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ paymentId }),
  });
  const data = await res.json();

  // Monetbil renvoie un statut numérique : 1 = succès (voir constantes STATUS_SUCCESS)
  const status = data?.status ?? data?.data?.status;
  const confirmed = status === 1 || status === '1' || data?.message === 'success';

  return {
    providerTransactionId: req.body?.payment_ref || paymentId,
    status: confirmed ? 'confirmed' : 'failed',
    raw: data,
  };
}

module.exports = { createPayment, verifyWebhook };
