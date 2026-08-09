require('dotenv').config();
const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const cron = require('node-cron');

const authRoutes = require('./routes/auth');
const { router: paymentsRoutes } = require('./routes/payments');
const webhookRoutes = require('./routes/webhook');
const adminRoutes = require('./routes/admin');
const contentRoutes = require('./routes/content');
const { expireSubscriptions } = require('./jobs/expireSubscriptions');

const app = express();

app.use(cors({ origin: process.env.PUBLIC_FRONTEND_URL || '*' }));

// Le webhook doit être monté AVANT express.json() global si le provider
// envoie un Content-Type particulier ; ici on utilise urlencoded/json
// standards donc l'ordre n'est pas critique, mais on garde la route
// webhook explicite pour rester clair sur ce qui vient de l'extérieur.
app.use(express.json());

const apiLimiter = rateLimit({ windowMs: 60 * 1000, max: 60 });
app.use('/api/', apiLimiter);

app.get('/health', (req, res) => res.json({ ok: true, time: new Date().toISOString() }));

app.use('/api/auth', authRoutes);
app.use('/api/payments', paymentsRoutes);
app.use('/api/webhook', webhookRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/content', contentRoutes);

// Gestion d'erreurs centralisée
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Erreur serveur.' });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`CineUS payments backend démarré sur le port ${PORT}`);
});

// Vérifie les abonnements expirés toutes les 15 minutes
cron.schedule('*/15 * * * *', () => {
  expireSubscriptions();
});
