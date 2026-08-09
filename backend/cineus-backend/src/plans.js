/**
 * Définition centrale des offres CineUS Premium.
 * Toute modification de prix/durée se fait UNIQUEMENT ici — le reste
 * du backend (paiement, webhook, expiration) lit cette source unique.
 *
 * durationHours : durée d'accès accordée après paiement confirmé.
 * dailyLimit    : nombre de contenus premium consultables par jour
 *                 (null = illimité). À faire respecter côté API
 *                 catalogue/critiques en comptant les accès du jour.
 */

const PLANS = {
  essai_gratuit: {
    id: 'essai_gratuit',
    label: 'Essai gratuit',
    price: 0,
    currency: 'XAF',
    durationHours: 24,
    dailyLimit: 3,
    requiresPayment: false,
    oncePerAccount: true,
  },
  journalier: {
    id: 'journalier',
    label: 'Journalier',
    price: 300,
    currency: 'XAF',
    durationHours: 24,
    dailyLimit: 5,
    requiresPayment: true,
    oncePerAccount: false,
  },
  hebdomadaire: {
    id: 'hebdomadaire',
    label: 'Hebdomadaire',
    price: 1500,
    currency: 'XAF',
    durationHours: 24 * 7,
    dailyLimit: 15,
    requiresPayment: true,
    oncePerAccount: false,
  },
  mensuel: {
    id: 'mensuel',
    label: 'Mensuel',
    price: 2500,
    currency: 'XAF',
    durationHours: 24 * 30,
    dailyLimit: null,
    requiresPayment: true,
    oncePerAccount: false,
  },
  annuel: {
    id: 'annuel',
    label: 'Annuel',
    price: 22000,
    currency: 'XAF',
    durationHours: 24 * 365,
    dailyLimit: null,
    requiresPayment: true,
    oncePerAccount: false,
  },
};

function getPlan(planId) {
  const plan = PLANS[planId];
  if (!plan) {
    const err = new Error(`Plan inconnu: ${planId}`);
    err.status = 400;
    throw err;
  }
  return plan;
}

function listPlans() {
  return Object.values(PLANS);
}

module.exports = { PLANS, getPlan, listPlans };
