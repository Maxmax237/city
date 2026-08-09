/* =========================================================
   CineUS Premium - Système de traduction FR / EN
   ========================================================= */
const TRANSLATIONS = {
  fr: {
    nav_home:"Accueil", nav_catalog:"Catalogue", nav_premium:"Premium", nav_community:"Communauté",
    nav_quiz:"Quiz", nav_contact:"Contact", nav_login:"Se connecter", nav_signup:"Inscription",
    nav_profile:"Mon compte", nav_logout:"Déconnexion", nav_search_ph:"Rechercher un film, une série...",
    topbar_msg:"🎬 Nouveau : avant-premières exclusives 48h avant tout le monde avec l'offre Premium.",
    topbar_cta:"Découvrir",
    hero_badge:"Avant-première exclusive", hero_watch:"Voir la bande-annonce", hero_add:"Ajouter à ma liste",
    sec_trending:"Tendances du moment", sec_upcoming:"Prochaines sorties US", sec_series:"Séries incontournables",
    sec_seeall:"Voir tout →",
    premium_title:"Débloquez l'expérience Premium", 
    premium_text:"Bandes-annonces en avant-première 48h, critiques exclusives, zéro publicité, quiz réservés et bien plus.",
    premium_cta:"Devenir Premium",
    footer_about:"Votre référence n°1 pour l'actualité des films et séries américaines. Bandes-annonces officielles, critiques exclusives et avant-premières.",
    footer_nav:"Navigation", footer_legal:"Légal", footer_contact:"Contact",
    footer_mentions:"Mentions légales", footer_privacy:"Confidentialité", footer_cgv:"CGV / Abonnements",
    footer_cookies:"Cookies", footer_rights:"Tous droits réservés. Marques et contenus © de leurs propriétaires respectifs.",
    footer_disclaimer:"CineUS Premium est un site d'actualité, de critiques et d'orientation vers les plateformes légales de streaming. Nous ne diffusons aucun contenu protégé.",
    login_title:"Connexion", login_sub:"Accédez à votre espace CineUS Premium",
    login_email:"Adresse email", login_pass:"Mot de passe", login_btn:"Se connecter",
    login_noaccount:"Pas encore de compte ?",
    signup_title:"Créer un compte", signup_sub:"Rejoignez la communauté CineUS Premium",
    signup_name:"Nom complet", signup_email:"Adresse email", signup_pass:"Mot de passe",
    signup_phone:"Téléphone (optionnel)", signup_btn:"Créer mon compte",
    signup_hasaccount:"Déjà membre ?",
    catalog_title:"Catalogue Films & Séries US", catalog_sub:"Explorez plus de contenus américains, filtrez par genre, année ou type.",
    filter_all:"Tous", filter_film:"Films", filter_serie:"Séries",
    premium_only_tag:"Exclusif Premium", upcoming_tag:"Bientôt",
    review_locked_title:"Contenu réservé aux membres Premium",
    review_locked_text:"Abonnez-vous pour lire les critiques exclusives de notre rédaction.",
    review_locked_cta:"Débloquer avec Premium",
    plan_monthly:"Mensuel", plan_yearly:"Annuel", plan_save:"Économisez 27%",
    plan_feature1:"Avant-premières 48h avant tout le monde",
    plan_feature2:"Critiques exclusives de la rédaction",
    plan_feature3:"Zéro publicité sur tout le site",
    plan_feature4:"Accès aux quiz et défis Premium",
    plan_feature5:"Alertes personnalisées par email",
    plan_feature6:"Badge Premium sur votre profil",
    pay_choose:"Choisissez votre moyen de paiement", pay_secure:"Paiement 100% sécurisé",
    contact_title:"Contactez-nous", contact_sub:"Une question, un partenariat, une remarque ? Écrivez-nous.",
    contact_name:"Nom complet", contact_email:"Email", contact_subject:"Sujet", contact_message:"Message",
    contact_send:"Envoyer le message", contact_sent:"✅ Message envoyé avec succès !",
    quiz_title:"Quiz Ciné US", quiz_sub:"Testez vos connaissances sur le cinéma et les séries américaines",
    quiz_start:"Commencer le quiz", quiz_next:"Question suivante", quiz_finish:"Voir mon score",
    quiz_score:"Votre score",
    community_title:"Communauté & Avis", community_sub:"Découvrez ce que la communauté pense des dernières sorties",
    newsletter_title:"Ne manquez aucune sortie", newsletter_text:"Recevez les alertes de sorties et avant-premières.",
    newsletter_ph:"Votre adresse email", newsletter_btn:"S'abonner",
  },
  en: {
    nav_home:"Home", nav_catalog:"Catalog", nav_premium:"Premium", nav_community:"Community",
    nav_quiz:"Quiz", nav_contact:"Contact", nav_login:"Log in", nav_signup:"Sign up",
    nav_profile:"My account", nav_logout:"Log out", nav_search_ph:"Search a movie, a show...",
    topbar_msg:"🎬 New: exclusive early access trailers 48h before everyone with Premium.",
    topbar_cta:"Discover",
    hero_badge:"Exclusive Premiere", hero_watch:"Watch trailer", hero_add:"Add to my list",
    sec_trending:"Trending now", sec_upcoming:"Upcoming US releases", sec_series:"Must-watch series",
    sec_seeall:"See all →",
    premium_title:"Unlock the Premium experience",
    premium_text:"48h early-access trailers, exclusive reviews, zero ads, premium quizzes and more.",
    premium_cta:"Go Premium",
    footer_about:"Your #1 reference for American movies and TV shows news. Official trailers, exclusive reviews and premieres.",
    footer_nav:"Navigation", footer_legal:"Legal", footer_contact:"Contact",
    footer_mentions:"Legal notice", footer_privacy:"Privacy", footer_cgv:"Terms / Subscriptions",
    footer_cookies:"Cookies", footer_rights:"All rights reserved. Brands and content © their respective owners.",
    footer_disclaimer:"CineUS Premium is a news, review and legal-platform-referral website. We do not host or stream any copyrighted content.",
    login_title:"Log in", login_sub:"Access your CineUS Premium account",
    login_email:"Email address", login_pass:"Password", login_btn:"Log in",
    login_noaccount:"Don't have an account?",
    signup_title:"Create account", signup_sub:"Join the CineUS Premium community",
    signup_name:"Full name", signup_email:"Email address", signup_pass:"Password",
    signup_phone:"Phone (optional)", signup_btn:"Create my account",
    signup_hasaccount:"Already a member?",
    catalog_title:"US Movies & Series Catalog", catalog_sub:"Explore American content, filter by genre, year or type.",
    filter_all:"All", filter_film:"Movies", filter_serie:"Series",
    premium_only_tag:"Premium Exclusive", upcoming_tag:"Coming soon",
    review_locked_title:"Premium members only content",
    review_locked_text:"Subscribe to read our editorial team's exclusive reviews.",
    review_locked_cta:"Unlock with Premium",
    plan_monthly:"Monthly", plan_yearly:"Yearly", plan_save:"Save 27%",
    plan_feature1:"48h early-access before everyone",
    plan_feature2:"Exclusive editorial reviews",
    plan_feature3:"Zero ads across the site",
    plan_feature4:"Access to Premium quizzes and challenges",
    plan_feature5:"Personalized email alerts",
    plan_feature6:"Premium badge on your profile",
    pay_choose:"Choose your payment method", pay_secure:"100% secure payment",
    contact_title:"Contact us", contact_sub:"A question, a partnership, feedback? Write to us.",
    contact_name:"Full name", contact_email:"Email", contact_subject:"Subject", contact_message:"Message",
    contact_send:"Send message", contact_sent:"✅ Message sent successfully!",
    quiz_title:"US Movie Quiz", quiz_sub:"Test your knowledge about American movies and series",
    quiz_start:"Start quiz", quiz_next:"Next question", quiz_finish:"See my score",
    quiz_score:"Your score",
    community_title:"Community & Reviews", community_sub:"See what the community thinks about the latest releases",
    newsletter_title:"Never miss a release", newsletter_text:"Get alerts for releases and premieres.",
    newsletter_ph:"Your email address", newsletter_btn:"Subscribe",
  }
};

function getLang(){
  return localStorage.getItem('cineus_lang') || 'fr';
}
function setLang(lang){
  localStorage.setItem('cineus_lang', lang);
  applyTranslations();
  document.documentElement.setAttribute('lang', lang);
  document.dispatchEvent(new CustomEvent('langchange', {detail:{lang}}));
}
function t(key){
  const lang = getLang();
  return (TRANSLATIONS[lang] && TRANSLATIONS[lang][key]) || (TRANSLATIONS.fr[key]) || key;
}
function applyTranslations(){
  const lang = getLang();
  document.querySelectorAll('[data-i18n]').forEach(el=>{
    const key = el.getAttribute('data-i18n');
    el.textContent = t(key);
  });
  document.querySelectorAll('[data-i18n-ph]').forEach(el=>{
    const key = el.getAttribute('data-i18n-ph');
    el.setAttribute('placeholder', t(key));
  });
  document.querySelectorAll('.lang-switch button').forEach(btn=>{
    btn.classList.toggle('active', btn.dataset.lang === lang);
  });
}
document.addEventListener('DOMContentLoaded', applyTranslations);
