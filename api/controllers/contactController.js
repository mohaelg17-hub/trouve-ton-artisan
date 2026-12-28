const { Artisan } = require('../models');
const transporter = require('../config/mailer');
const validator = require('validator');
const MessageContact = require('../models/MessageContact');
const { isMongoConnected } = require('../config/mongo');

// Enregistre le message dans MongoDB. Une panne de MongoDB ne doit jamais
// empêcher l'envoi du message : l'erreur est seulement journalisée.
async function enregistrerMessage(donnees) {
  if (!isMongoConnected()) return;
  try {
    await MessageContact.create(donnees);
  } catch (err) {
    console.error("Erreur lors de l'enregistrement du message dans MongoDB :", err.message);
  }
}

exports.sendContactMessage = async (req, res) => {
  try {
    const { nom, email, objet, message } = req.body || {};
    const champs = [nom, email, objet, message];

    // Tous les champs doivent être des chaînes non vides
    if (champs.some((champ) => typeof champ !== 'string' || champ.trim() === '')) {
      return res.status(400).json({ message: 'Tous les champs sont obligatoires.' });
    }

    if (!validator.isEmail(email)) {
      return res.status(400).json({ message: "L'adresse email n'est pas valide." });
    }

    if (nom.length > 100 || objet.length > 200 || message.length > 2000) {
      return res.status(400).json({ message: 'Un ou plusieurs champs dépassent la longueur autorisée.' });
    }

    if (!validator.isInt(String(req.params.id), { min: 1 })) {
      return res.status(400).json({ message: "Identifiant d'artisan invalide." });
    }

    const artisan = await Artisan.findByPk(req.params.id);
    if (!artisan) {
      return res.status(404).json({ message: 'Artisan non trouvé.' });
    }

    const historique = {
      artisanId: artisan.id,
      artisanNom: artisan.nom,
      expediteur: { nom: nom.trim(), email: email.trim() },
      objet: objet.trim(),
      message: message.trim(),
    };

    try {
      await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: artisan.email,
        replyTo: email,
        subject: `[Trouve ton artisan] ${objet}`,
        text: `Message de : ${nom} (${email})\n\n${message}`,
      });
    } catch (err) {
      await enregistrerMessage({ ...historique, statut: 'echec' });
      throw err;
    }

    await enregistrerMessage({ ...historique, statut: 'envoye' });
    res.json({ message: 'Message envoyé avec succès.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur lors de l'envoi du message." });
  }
};

// Statistiques anonymes : nombre de messages reçus par artisan (aucune donnée personnelle).
// Utilise le pipeline d'agrégation de MongoDB.
exports.getContactStats = async (req, res) => {
  if (!isMongoConnected()) {
    return res.status(503).json({ message: 'Historique des messages indisponible.' });
  }
  try {
    const stats = await MessageContact.aggregate([
      { $match: { statut: 'envoye' } },
      {
        $group: {
          _id: '$artisanId',
          artisanNom: { $first: '$artisanNom' },
          nombreMessages: { $sum: 1 },
          dernierMessage: { $max: '$createdAt' },
        },
      },
      { $sort: { nombreMessages: -1 } },
      { $project: { _id: 0, artisanId: '$_id', artisanNom: 1, nombreMessages: 1, dernierMessage: 1 } },
    ]);
    res.json(stats);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erreur lors du calcul des statistiques.' });
  }
};
