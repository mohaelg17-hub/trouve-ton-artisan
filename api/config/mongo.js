require('dotenv').config({ quiet: true });
const mongoose = require('mongoose');

// Connexion à MongoDB (base NoSQL), utilisée pour l'historique des messages de contact.
// Si MONGODB_URI n'est pas défini, l'application fonctionne quand même sans historique.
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
  }
}

// Vrai si la connexion MongoDB est ouverte
function isMongoConnected() {
  return mongoose.connection.readyState === 1;
}

module.exports = { connectMongo, isMongoConnected };
