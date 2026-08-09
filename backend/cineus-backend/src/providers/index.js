/**
 * Sélectionne le provider de paiement actif selon PAYMENT_PROVIDER.
 * Chaque provider expose deux méthodes :
 *   - createPayment({ transactionId, amount, currency, plan, user, notifyUrl, returnUrl })
 *       -> { paymentUrl }
 *   - verifyWebhook(req)
 *       -> { providerTransactionId, status: 'confirmed'|'failed', localTransactionId }
 *
 * Ajouter un nouveau prestataire = créer un fichier providers/xxx.js
 * qui respecte cette même interface, puis l'enregistrer ci-dessous.
 */

const cinetpay = require('./cinetpay');
const monetbil = require('./monetbil');

const providers = {
  cinetpay,
  monetbil,
};

function getActiveProvider() {
  const name = (process.env.PAYMENT_PROVIDER || 'cinetpay').toLowerCase();
  const provider = providers[name];
  if (!provider) {
    throw new Error(
      `Provider de paiement inconnu: "${name}". Valeurs possibles: ${Object.keys(providers).join(', ')}`
    );
  }
  return { name, ...provider };
}

module.exports = { getActiveProvider, providers };
