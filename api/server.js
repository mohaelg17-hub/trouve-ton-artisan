require('dotenv').config({ quiet: true });
const app = require('./app');
const { sequelize } = require('./models');
const { connectMongo } = require('./config/mongo');

const PORT = process.env.PORT || 3001;

// MySQL est indispensable : sans lui, le serveur ne démarre pas.
// MongoDB est facultatif : il ne sert qu'à l'historique des messages.
sequelize.authenticate()
  .then(async () => {
    console.log('✅ Connexion à la base de données MySQL réussie.');
    await connectMongo();
    app.listen(PORT, () => {
      console.log(`🚀 Serveur démarré sur http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ Impossible de se connecter à la base de données :', err);
  });
