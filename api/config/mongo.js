require('dotenv').config({ quiet: true });
const mongoose = require('mongoose');

// Délai entre deux tentatives de connexion après un échec
const DELAI_NOUVELLE_TENTATIVE = 30 * 1000;

// Connexion à MongoDB (base NoSQL), utilisée pour l'historique des messages de contact.
// Si MONGODB_URI n'est pas défini, l'application fonctionne quand même sans historique.
// En cas d'échec (réseau, accès IP refusé…), une nouvelle tentative est programmée :
// le serveur démarre quand même et l'historique se réactive dès que MongoDB répond.
async function connectMongo() {
  if (!process.env.MONGODB_URI) {
    console.warn('⚠️  MONGODB_URI non défini : historique des messages désactivé.');
    return;
  }
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connexion à MongoDB réussie.');
  } catch (err) {
    console.error('❌ Connexion à MongoDB impossible :', err.message);
    console.log(`↻ Nouvelle tentative dans ${DELAI_NOUVELLE_TENTATIVE / 1000} secondes.`);
    setTimeout(connectMongo, DELAI_NOUVELLE_TENTATIVE).unref();
  }
}

// Vrai si la connexion MongoDB est ouverte
function isMongoConnected() {
  return mongoose.connection.readyState === 1;
}

module.exports = { connectMongo, isMongoConnected };
