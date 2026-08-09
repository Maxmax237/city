const db = require('../db');

/**
 * Repasse en 'aucun' tout utilisateur dont premium_until est dépassé.
 * Appelé toutes les 15 minutes par le cron (voir server.js), et peut
 * aussi être lancé manuellement : npm run expire-check
 */
function expireSubscriptions() {
  const now = new Date().toISOString();
  const result = db
    .prepare(
      `UPDATE users SET is_premium = 0, premium_plan = 'aucun'
       WHERE is_premium = 1 AND premium_until IS NOT NULL AND premium_until < ?`
    )
    .run(now);

  if (result.changes > 0) {
    console.log(`[expireSubscriptions] ${result.changes} abonnement(s) expiré(s) et désactivé(s).`);
  }
  return result.changes;
}

module.exports = { expireSubscriptions };

if (require.main === module) {
  expireSubscriptions();
  process.exit(0);
}
