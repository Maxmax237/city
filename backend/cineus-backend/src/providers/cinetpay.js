const fetch = require('node-fetch');

const INIT_URL = 'https://api-checkout.cinetpay.com/v2/payment';
const CHECK_URL = 'https://api-checkout.cinetpay.com/v2/payment/check';

/**
 * Crée un lien de paiement CinetPay pour une transaction.
 * CinetPay gère nativement : carte Visa/Mastercard, Orange Money,
 * MTN Mobile Money, Moov Money, et plusieurs pays au-delà du Cameroun.
 */
async function createPayment({ transactionId, amount, currency, plan, user, notifyUrl, returnUrl }) {
  const apikey = process.env.CINETPAY_API_KEY;
  const site_id = process.env.CINETPAY_SITE_ID;
  if (!apikey || !site_id) {
    const err = new Error(
      "Configuration CinetPay manquante : renseigne CINETPAY_API_KEY et CINETPAY_SITE_ID dans .env avant d'accepter des paiements."
    );
    err.status = 500;
    throw err;
  }

  const body = {
    apikey,
    site_id,
    transaction_id: transactionId,
    amount,
    currency: currency || 'XAF',
    description: `CineUS Premium - Plan ${plan.label}`,
    notify_url: notifyUrl,
    return_url: returnUrl,
    channels: 'ALL', // carte + tout mobile money disponible dans le pays du client
    customer_name: user.name || 'Client',
    customer_email: user.email,
    customer_phone_number: user.phone || '',
  };

  const res = await fetch(INIT_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json();

  if (data.code !== '201' || !data?.data?.payment_url) {
    const err = new Error(`Échec d'initialisation CinetPay: ${data.message || 'erreur inconnue'}`);
    err.status = 502;
    err.providerResponse = data;
    throw err;
  }

  return { paymentUrl: data.data.payment_url, providerRef: data.data.payment_token };
}

/**
 * CinetPay envoie une notification POST minimale au notify_url.
 * Par sécurité on NE FAIT JAMAIS confiance au corps de la requête :
 * on rappelle systématiquement l'API "check" de CinetPay avec
 * transaction_id pour connaître le VRAI statut, infalsifiable côté client.
 */
async function verifyWebhook(req) {
  const apikey = process.env.CINETPAY_API_KEY;
  const site_id = process.env.CINETPAY_SITE_ID;
  const transactionId = req.body?.cpm_trans_id || req.body?.transaction_id;

  if (!transactionId) {
    const err = new Error('Webhook CinetPay reçu sans transaction_id.');
    err.status = 400;
    throw err;
  }

  const res = await fetch(CHECK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ apikey, site_id, transaction_id: transactionId }),
  });
  const data = await res.json();

  const accepted = data?.data?.status === 'ACCEPTED';
  return {
    providerTransactionId: transactionId,
    status: accepted ? 'confirmed' : 'failed',
    raw: data,
  };
}

module.exports = { createPayment, verifyWebhook };
