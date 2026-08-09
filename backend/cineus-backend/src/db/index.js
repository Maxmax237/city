const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');

const dataDir = path.join(__dirname, '..', '..', 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const db = new Database(path.join(dataDir, 'cineus.sqlite'));
db.pragma('journal_mode = WAL');

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  phone TEXT,
  country TEXT,
  preferred_lang TEXT DEFAULT 'fr',
  is_premium INTEGER DEFAULT 0,
  premium_plan TEXT DEFAULT 'aucun',
  premium_since TEXT,
  premium_until TEXT,
  trial_used INTEGER DEFAULT 0,
  status TEXT DEFAULT 'actif',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS transactions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  plan_id TEXT NOT NULL,
  amount INTEGER NOT NULL,
  currency TEXT NOT NULL,
  provider TEXT NOT NULL,
  provider_transaction_id TEXT,
  status TEXT NOT NULL DEFAULT 'pending', -- pending | confirmed | failed | cancelled
  payment_url TEXT,
  raw_webhook_payload TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  confirmed_at TEXT,
  FOREIGN KEY(user_id) REFERENCES users(id)
);

CREATE INDEX IF NOT EXISTS idx_transactions_user ON transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_provider_tx ON transactions(provider_transaction_id);
CREATE INDEX IF NOT EXISTS idx_users_premium_until ON users(premium_until);

-- ================= Contenu du site =================

CREATE TABLE IF NOT EXISTS titles (
  id TEXT PRIMARY KEY,
  title_en TEXT NOT NULL,
  title_fr TEXT NOT NULL,
  synopsis_en TEXT DEFAULT '',
  synopsis_fr TEXT DEFAULT '',
  poster_url TEXT,
  backdrop_url TEXT,
  studio TEXT DEFAULT '',
  rating REAL DEFAULT 0,
  release_date TEXT,
  genres TEXT DEFAULT '[]', -- JSON array
  type TEXT DEFAULT 'film', -- film | serie
  status TEXT DEFAULT 'publié', -- publié | à_venir
  premium_exclusive INTEGER DEFAULT 0,
  trailer_id TEXT DEFAULT '',
  affiliate_url TEXT DEFAULT '',
  affiliate_platform TEXT DEFAULT '',
  popularity INTEGER DEFAULT 0,
  partner_id TEXT DEFAULT '',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS reviews (
  id TEXT PRIMARY KEY,
  title_id TEXT NOT NULL,
  title_name TEXT DEFAULT '',
  author_name TEXT NOT NULL,
  rating REAL DEFAULT 5,
  comment TEXT NOT NULL,
  approved INTEGER DEFAULT 1,
  premium_only INTEGER DEFAULT 0,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_reviews_title ON reviews(title_id);

CREATE TABLE IF NOT EXISTS watchlist (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  title_id TEXT NOT NULL,
  title_name TEXT DEFAULT '',
  poster_url TEXT DEFAULT '',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, title_id)
);

CREATE TABLE IF NOT EXISTS contact_messages (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT DEFAULT '',
  message TEXT NOT NULL,
  status TEXT DEFAULT 'nouveau',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS newsletter (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  lang TEXT DEFAULT 'fr',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS partners (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT DEFAULT '',
  commission_rate REAL DEFAULT 5,
  total_earned INTEGER DEFAULT 0,
  total_paid INTEGER DEFAULT 0,
  contact_email TEXT DEFAULT '',
  contact_phone TEXT DEFAULT '',
  status TEXT DEFAULT 'actif',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS commission_ledger (
  id TEXT PRIMARY KEY,
  partner_id TEXT NOT NULL,
  partner_name TEXT DEFAULT '',
  payment_id TEXT DEFAULT '', -- id de la transaction à l'origine de la commission
  period TEXT DEFAULT '',
  amount_due INTEGER DEFAULT 0,
  status TEXT DEFAULT 'en_attente', -- en_attente | payé
  bank_ref TEXT DEFAULT '',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS quiz_questions (
  id TEXT PRIMARY KEY,
  question_fr TEXT NOT NULL,
  question_en TEXT NOT NULL,
  option_a TEXT NOT NULL,
  option_b TEXT NOT NULL,
  option_c TEXT NOT NULL,
  option_d TEXT NOT NULL,
  correct TEXT NOT NULL, -- 'a' | 'b' | 'c' | 'd'
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
`);

module.exports = db;
