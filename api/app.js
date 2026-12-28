const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const categorieRoutes = require('./routes/categorieRoutes');
const artisanRoutes = require('./routes/artisanRoutes');
const contactRoutes = require('./routes/contactRoutes');

// L'application est séparée du démarrage du serveur (server.js)
// pour pouvoir être testée avec Supertest sans ouvrir de port.
const app = express();

const corsOptions = {
  origin: [
    'http://localhost:5173',
    'https://trouve-ton-artisan-ten-eosin.vercel.app',
    'https://trouve-ton-artisan-72b7snrs5-moha-6ef.vercel.app',
  ],
};

// Limite chaque adresse IP à 100 requêtes par tranche de 15 minutes
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
});

app.use(helmet());
app.use(limiter);
app.use(cors(corsOptions));
app.use(express.json({ limit: '10kb' }));

app.use('/api/categories', categorieRoutes);
app.use('/api/artisans', artisanRoutes);
app.use('/api/contact', contactRoutes);

app.get('/', (req, res) => {
  res.send('API Trouve ton artisan – ça fonctionne !');
});

// Route inconnue
app.use((req, res) => {
  res.status(404).json({ message: 'Ressource introuvable.' });
});

module.exports = app;
