/**
 * Remplit la base avec un peu de contenu de démonstration pour que le
 * site ne soit pas vide au premier lancement : quelques titres, un
 * partenaire, quelques questions de quiz. Ne touche jamais aux
 * utilisateurs ni aux transactions réelles. Peut être relancé sans
 * risque de doublons (vérifie l'existant avant d'insérer).
 */
const { v4: uuidv4 } = require('uuid');
const db = require('./db');

function seedTitles() {
  const count = db.prepare('SELECT COUNT(*) as n FROM titles').get().n;
  if (count > 0) {
    console.log(`titles: déjà ${count} entrée(s), seed ignoré.`);
    return;
  }
  const sample = [
    {
      title_en: 'Neon Horizon', title_fr: 'Horizon Néon', type: 'film', studio: 'Aurora Pictures',
      rating: 4.4, popularity: 92, premium_exclusive: 1, status: 'publié',
      genres: ['Science-fiction', 'Action'],
      synopsis_en: 'A pilot races against time across a dying solar system.',
      synopsis_fr: 'Une pilote court contre la montre à travers un système solaire mourant.',
      poster_url: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=600',
      backdrop_url: 'https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?w=1600',
      trailer_id: 'dQw4w9WgXcQ', affiliate_platform: 'Prime Video', affiliate_url: 'https://www.primevideo.com',
    },
    {
      title_en: 'The Last Precinct', title_fr: 'Le Dernier Commissariat', type: 'serie', studio: 'Warner TV',
      rating: 4.1, popularity: 80, premium_exclusive: 0, status: 'publié',
      genres: ['Policier', 'Drame'],
      synopsis_en: 'A veteran detective takes on one final case in a crumbling city.',
      synopsis_fr: "Un détective vétéran affronte une dernière enquête dans une ville en ruine.",
      poster_url: 'https://images.unsplash.com/photo-1509281373149-e957c6296406?w=600',
      backdrop_url: 'https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=1600',
      trailer_id: 'dQw4w9WgXcQ', affiliate_platform: 'HBO Max', affiliate_url: 'https://www.max.com',
    },
    {
      title_en: 'Wildfire Season', title_fr: 'Saison des Feux', type: 'film', studio: 'Redline Films',
      rating: 3.9, popularity: 65, premium_exclusive: 0, status: 'à_venir',
      genres: ['Drame', 'Thriller'],
      synopsis_en: 'A team of firefighters battles nature and each other.',
      synopsis_fr: "Une équipe de pompiers affronte la nature et ses propres tensions.",
      poster_url: 'https://images.unsplash.com/photo-1500462918059-b1a0cb512f1d?w=600',
      backdrop_url: 'https://images.unsplash.com/photo-1500462918059-b1a0cb512f1d?w=1600',
      trailer_id: 'dQw4w9WgXcQ', affiliate_platform: 'Netflix', affiliate_url: 'https://www.netflix.com',
    },
  ];

  const insert = db.prepare(
    `INSERT INTO titles (id, title_en, title_fr, synopsis_en, synopsis_fr, poster_url, backdrop_url, studio,
       rating, release_date, genres, type, status, premium_exclusive, trailer_id, affiliate_url,
       affiliate_platform, popularity, partner_id)
     VALUES (@id,@title_en,@title_fr,@synopsis_en,@synopsis_fr,@poster_url,@backdrop_url,@studio,
       @rating,@release_date,@genres,@type,@status,@premium_exclusive,@trailer_id,@affiliate_url,
       @affiliate_platform,@popularity,@partner_id)`
  );
  for (const t of sample) {
    insert.run({
      id: 't_' + uuidv4(),
      release_date: new Date().toISOString(),
      partner_id: '',
      ...t,
      genres: JSON.stringify(t.genres),
    });
  }
  console.log(`titles: ${sample.length} entrée(s) ajoutée(s).`);
}

function seedQuiz() {
  const count = db.prepare('SELECT COUNT(*) as n FROM quiz_questions').get().n;
  if (count > 0) {
    console.log(`quiz_questions: déjà ${count} entrée(s), seed ignoré.`);
    return;
  }
  const questions = [
    { question_fr: 'Quel studio a produit "Jurassic Park" ?', question_en: 'Which studio produced "Jurassic Park"?', option_a: 'Universal', option_b: 'Paramount', option_c: 'Disney', option_d: 'Sony', correct: 'a' },
    { question_fr: 'En quelle année est sorti le premier "Matrix" ?', question_en: 'What year was the first "Matrix" released?', option_a: '1995', option_b: '1999', option_c: '2001', option_d: '2003', correct: 'b' },
    { question_fr: 'Qui réalise "Oppenheimer" (2023) ?', question_en: 'Who directed "Oppenheimer" (2023)?', option_a: 'James Cameron', option_b: 'Denis Villeneuve', option_c: 'Christopher Nolan', option_d: 'Ridley Scott', correct: 'c' },
  ];
  const insert = db.prepare(
    `INSERT INTO quiz_questions (id, question_fr, question_en, option_a, option_b, option_c, option_d, correct)
     VALUES (?,?,?,?,?,?,?,?)`
  );
  for (const q of questions) {
    insert.run('qz_' + uuidv4(), q.question_fr, q.question_en, q.option_a, q.option_b, q.option_c, q.option_d, q.correct);
  }
  console.log(`quiz_questions: ${questions.length} entrée(s) ajoutée(s).`);
}

function seedPartner() {
  const count = db.prepare('SELECT COUNT(*) as n FROM partners').get().n;
  if (count > 0) {
    console.log(`partners: déjà ${count} entrée(s), seed ignoré.`);
    return;
  }
  db.prepare(
    `INSERT INTO partners (id, name, type, commission_rate, contact_email, status)
     VALUES (?,?,?,?,?,?)`
  ).run('pt_' + uuidv4(), 'Studio Partenaire Démo', 'Studio', 5, 'contact@partenaire-demo.example', 'actif');
  console.log('partners: 1 entrée ajoutée.');
}

seedTitles();
seedQuiz();
seedPartner();
console.log('\nSeed terminé.');
